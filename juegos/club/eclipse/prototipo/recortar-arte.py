# Recorta del arte grande del juego solo lo que usa el prototipo (carpeta arte/).
# POR QUÉ: así carga poco. Se corre desde juegos/club/eclipse: python3 prototipo/recortar-arte.py
from PIL import Image

def abrir(f):                      # abre una imagen con transparencia
    return Image.open(f).convert('RGBA')

def guardar(im, nombre):           # guarda comprimida en la carpeta arte/
    im.save('prototipo/arte/' + nombre + '.webp', quality=88)

def tira(celdas, lado):            # pega varias imágenes en una fila de cuadros iguales
    s = Image.new('RGBA', (lado * len(celdas), lado))
    for i, c in enumerate(celdas):
        s.alpha_composite(c.resize((lado, lado), Image.LANCZOS), (i * lado, 0))
    return s

# Iconos: (hoja de grabados, fila, columna). El ORDEN es el mismo de ICONOS en datos.js.
ICONOS = [(5,2,0),(5,2,1),(5,2,2),(5,2,3),(5,3,0),(5,3,1),(5,3,2),(5,3,3),   # armas propias
          (3,0,2),(3,1,1),(0,0,0),(0,2,1),(1,2,0),(0,0,1),                    # armas generales
          (3,1,0),(0,0,3),(5,1,2),                                            # fusiones
          (3,1,0),(1,0,1),(1,3,3),(1,2,2),(1,1,2),(1,1,1),                    # objetos
          (3,3,0)]                                                            # cartas extra
hojas = {n: abrir(f'grabados{n}.webp') for n in range(6)}
def celda(im, f, c, cols, filas):  # recorta la casilla (fila f, columna c)
    w, h = im.width / cols, im.height / filas
    return im.crop((round(c*w), round(f*h), round((c+1)*w), round((f+1)*h)))
guardar(tira([celda(hojas[n], f, c, 4, 4) for n, f, c in ICONOS], 96), 'iconos')

# Suelos: la primera columna de materiales es el piso de cada mundo.
mat = abrir('materiales.webp')
guardar(tira([celda(mat, m, 0, 3, 3) for m in range(3)], 256), 'suelos')

# Adornos: 4 por mundo (cerezo, torii, farol, zorro, etc.).
bio = abrir('biomas.webp')
guardar(tira([celda(bio, f, c, 4, 3) for f in range(3) for c in range(4)], 160), 'adornos')

# Jefes finales, retratos de los 8 héroes, cofre y fondos de menú.
tit = abrir('titanes.webp')
guardar(tira([celda(tit, 0, c, 3, 1) for c in range(3)], 300), 'titanes')
ele = abrir('elenco.webp')
guardar(tira([celda(ele, i // 4, i % 4, 4, 4) for i in range(8)], 128), 'retratos')
guardar(celda(abrir('legendarias2.webp'), 1, 1, 4, 3).resize((96, 85)), 'cofre')
for m in range(3):
    guardar(Image.open(f'vista{m}.webp').convert('RGB').resize((960, 640)), f'fondo{m}')
