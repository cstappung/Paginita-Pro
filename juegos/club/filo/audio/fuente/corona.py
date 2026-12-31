"""Los efectos de La Corona (zona de los 20.000 m). Los usa efectos.py: python efectos.py corona
Escribe ../../zonas/corona.mp3 y corona-sonido.json.

Allá arriba no hay calle: viento, bronce y mármol. Las campanas son de verdad
graves (parciales de campana, no de campanita) y nada sube ni baja de nota.
"""
import numpy as np
import sinte
from sinte import SR, cae, filtro, ruido, satura, taiko


def arma(X):
    suma, FM, ML, modos, chispazo, az, pronto, PANEL, RE, _lazo = (X[k] for k in 'suma FM ML modos chispazo az pronto PANEL RE _lazo'.split())
    # zumbido, prima, tercera menor, quinta, nominal… con dos voces casi juntas que laten
    BRONCE = ((.5, .8, .95), (.502, .5, .9), (1, 1, .55), (1.004, .6, .5), (1.19, .7, .38), (1.5, .4, .3), (2, .8, .26), (2.51, .3, .15), (2.66, .3, .13), (3.01, .25, .1), (4.1, .16, .06))
    PLOMO = ((.5, 1, .34), (1, .9, .22), (1.21, .8, .15), (1.63, .5, .1), (2.2, .35, .06), (3.4, .2, .03))      # rajada: apagada y desafinada
    n_ = lambda s: int(s * SR)

    def campana(k):                  # el Plomo cae sentado: badajo enorme y losa
        f = (73.4, 69.3)[k]
        return suma(1.9, (0, pronto(FM('cinematic-hits/cinematic-slam-massive', 0, 1.6, tono_=1.0 + .06 * k), .001), .7), (0, modos(f * 2, 1.9, BRONCE), .55), (0, taiko(48, .8, 1.1, .1), .8), (0, pronto(ML('Effects/Impacts/Metal-Hit', tono_=.30), .001), .7),
                    (.03, ML('Effects/Impacts/Rubble-Debris-Crash', .05, 1.4, tono_=.8), .35), (.02, corre(1.1, 240), .7))

    def corre(largo, f):             # la onda que se aleja a ras del mármol
        n = n_(largo)
        u = np.arange(n) / n
        tr = np.interp(np.arange(n), np.arange(0, n, 700), sinte.rng.uniform(.5, 1.4, len(range(0, n, 700))))
        return filtro(ruido(n), f * (1.5 - .8 * u), 1.0, 'banda') * 4 * tr * (1 - u) ** 1.4 * np.minimum(1, u * 18)

    def baston(k):                   # el gemelo clava el bastón de dos campanas
        return suma(1.2, (0, pronto(FM('impacts/impact-heavy-hard', tono_=.8 + .06 * k), .001), 1), (0, taiko(64, .5, 1, .2), .6), (0, modos((294, 262)[k], 1.1, BRONCE), .22), (.05, modos((294, 262)[k] * 1.006, 1.0, BRONCE), .16), (0, pronto(ML('Effects/Impacts/Metal-Hit', tono_=.62), .001), .3), (.02, corre(.9, 420), .8))

    def avisa_plomo():               # se empina: cadena que se tensa y metal que cruje, .95 s
        y = [(.02 + .86 * (i / 9) ** .8, pronto(FM('mechanical/mechanical-latch-heavy', tono_=.42 + .012 * i), .001), .35 + .07 * i) for i in range(10)]
        n = n_(.95)
        u = np.arange(n) / n
        return suma(.98, *y, (0, filtro(ruido(n), 170, 1.3, 'banda') * 5 * u ** 1.5, .9), (0, modos(73.4, .95, ((1, 1, 2), (1.01, .8, 2), (2.02, .3, 1))) * u ** 1.3, .5))

    def avisa_satelite():            # los tres aros se alinean: tres topes de bronce y aire que se junta, .9 s
        n = n_(.9)
        u = np.arange(n) / n
        t = [(.05 + .30 * i, suma(.35, (0, pronto(FM('mechanical/mechanical-lock-heavy', tono_=.8 + .1 * i), .001), .9), (0, modos(196 * (1, 1.5, 2)[i] / 1.5, .35, BRONCE), .3)), .6 + .2 * i) for i in range(3)]
        return suma(.94, *t, (0, filtro(ruido(n), 520 + 380 * u, 2.2, 'banda') * 4 * u ** 2, .8), (0, FM('mechanical/mechanical-slider-heavy', tono_=.7), .5))

    def avisa_gemelo():              # levanta el bastón: tela, aire y las dos campanas que se rozan, .8 s
        n = n_(.8)
        u = np.arange(n) / n
        return suma(.85, (0, FM('foley/foley-fabric-slide', tono_=.7), .7), (.0, filtro(ruido(n), 260 + 420 * u, 1.6, 'banda') * 4 * np.sin(np.pi * u) ** 1.4, .9), (.10, modos(294, .5, BRONCE), .22), (.30, modos(277, .45, BRONCE), .26), (.52, modos(294, .3, BRONCE), .32), (.6, pronto(FM('whooshes/whoosh-fast-medium', tono_=.7), .003), .5))

    def estrella(k):                 # la bola de luz sale: bocanada y bronce, nada de láser
        n = n_(.45)
        t = np.arange(n) / SR
        return suma(.8, (0, pronto(FM('booms-and-bass/boom-hit-soft', 0, .7, tono_=1.3), .001), .9), (0, filtro(ruido(n), 300 + 900 * np.exp(-t / .05), .9, 'banda') * 4 * np.exp(-t / .12), .9), (0, modos((196, 220)[k], .7, BRONCE), .28), (.0, chispazo(.3, 2000), .18))

    def voltea(k):                   # el mundo rueda: el aire pasa de un oído al otro por debajo, y la ropa
        n = n_(.55)
        u = np.arange(n) / n
        b = np.exp(-((u - .34) / np.where(u < .34, .16, .26)) ** 2)
        return suma(.72, (0, filtro(ruido(n), 150 + (620 + 70 * k) * b, 1.1, 'banda') * 5 * b, 1), (0, pronto(FM('whooshes/whoosh-slow-hard', .08, tono_=.62 + .06 * k), .004), .8), (0, pronto(FM('booms-and-bass/boom-hit-soft', 0, .5, tono_=.95), .002), .6), (.02, FM('foley/foley-fabric-slide', tono_=.8), .5), (.30, FM('foley/foley-fabric-touch', tono_=.7), .4))

    def pesado():                    # no puede: algo lo agarra al piso
        return suma(.5, (0, pronto(FM('impacts/impact-deep-firm', tono_=.7), .001), .9), (0, modos(98, .45, PLOMO), .6), (.03, pronto(FM('mechanical/mechanical-latch-heavy', tono_=.45), .001), .6))

    def aplasta():                   # le cae encima: la campana se raja y se desarma
        t = [(az(.05, .7) , modos(az(150, 460), .3, PANEL), az(.15, .5)) for _ in range(16)]
        return suma(1.7, (0, pronto(FM('cinematic-hits/cinematic-metal-big', 0, 1.5, tono_=.85), .001), .9), (0, pronto(FM('impacts/impact-deep-hard', tono_=.7), .001), .9), (0, modos(131, 1.1, PLOMO), .8), (.05, modos(139, .8, PLOMO), .5), (0, taiko(52, .8, 1.2, .1), .7), (.05, ML('Effects/Impacts/Rubble-Debris-Crash', 0, 1.5, tono_=.9), .6), *t)

    def refleja():                   # se cambia de cara: armadura y aire
        return suma(.6, (0, pronto(FM('whooshes/whoosh-fast-hard', tono_=.62), .003), .9), (0, modos(330, .3, PANEL), .3), (.05, FM('foley/foley-fabric-slide', tono_=.9), .5), (.36, pronto(FM('impacts/impact-medium-firm', tono_=.8), .001), .8), (.37, modos(262, .25, PANEL), .35))

    def llama():                     # el gemelo llama a su hermano: campanadas cada vez más juntas, 3,6 s
        y, t, k = [], 0.0, 0
        while t < 3.5:
            y.append((t, suma(.9, (0, modos((147, 175)[k % 2], .9, BRONCE), .5), (0, pronto(FM('impacts/impact-medium-soft', tono_=.6), .001), .5)), .45 + .55 * t / 3.5)); t += .62 - .38 * t / 3.5; k += 1
        n = n_(3.6)
        u = np.arange(n) / n
        return suma(3.65, *y, (0, filtro(ruido(n), 300, 1.6, 'banda') * 4 * u ** 2, .5))

    def levanta():                   # y el hermano vuelve
        return suma(1.5, (0, modos(147, 1.5, BRONCE), .6), (0, modos(220, 1.3, BRONCE), .4), (0, taiko(73, .8, 1.1, .1), .8), (0, pronto(FM('reverse-whooshes/reverse-whoosh-short-strong', tono_=.7), .01), .3), (.02, pronto(FM('booms-and-bass/boom-hit-strong', 0, 1.2, tono_=.9), .001), .7))

    def viento():                    # lazo: viento de altura, a rachas
        n = n_(7.6)
        t = np.arange(n) / SR
        r = .62 + .22 * np.sin(2 * np.pi * t / 7.0) + .16 * np.sin(2 * np.pi * t * 3 / 7.0 + 1)
        y = filtro(ruido(n), 210 + 170 * r, .8, 'banda') * 3 * r + filtro(ruido(n), 520 + 260 * r, 3.2, 'banda') * 1.1 * r ** 2 + filtro(ruido(n), 90, .8) * 3
        return _lazo(y, .6)

    def cortina():                   # lazo: la pared de luz que se acerca
        n = n_(2.25)
        t = np.arange(n) / SR
        y = sum(np.sin(2 * np.pi * 55 * k * t + k * k) / k ** .7 for k in (1, 2, 3, 5, 7, 9)) * .35 * (1 + .35 * np.sin(2 * np.pi * 7 * t))
        return _lazo(satura(y, 2) * .6 + filtro(ruido(n), 900, 1.1, 'banda') * 1.5 * (1 + .4 * np.sin(2 * np.pi * 3.5 * t)))

    def peso():                      # lazo: cerca del Plomo todo tira hacia abajo
        n = n_(2.25)
        t = np.arange(n) / SR
        y = np.sin(2 * np.pi * 49 * t) + .8 * np.sin(2 * np.pi * 50.5 * t) + .5 * np.sin(2 * np.pi * 98.5 * t) + .3 * np.sin(2 * np.pi * 118 * t)
        return _lazo(satura(y * .6, 2) * .7 + filtro(ruido(n), 140, 1.2, 'banda') * 2.2)

    M = dict(avisaPlomo=(avisa_plomo, -17), avisaSatelite=(avisa_satelite, -18), avisaGemelo=(avisa_gemelo, -18), pesado=(pesado, -18), aplasta=(aplasta, -10), refleja=(refleja, -19), llama=(llama, -17), levanta=(levanta, -13), viento=(viento, -21), cortina=(cortina, -20), peso=(peso, -20))
    for i in range(2):
        M[f'voltea{i + 1}'] = (lambda i=i: voltea(i), -15.5)
        M[f'campana{i + 1}'] = (lambda i=i: campana(i), -10)
        M[f'baston{i + 1}'] = (lambda i=i: baston(i), -13)
        M[f'estrella{i + 1}'] = (lambda i=i: estrella(i), -15)
    return M
