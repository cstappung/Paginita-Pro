# Radar Inmobiliario · Santiago

App local para detectar **oportunidades de inversión inmobiliaria en el Gran Santiago**:
scrapea avisos de **Portal Inmobiliario**, **TocToc**, **Yapo** y **ChilePropiedades** (en paralelo), fusiona los duplicados entre portales, normaliza precios a UF/m², estima el **valor de mercado**
de cada propiedad, el **arriendo** y la **rentabilidad**, y lo muestra en un **mapa de calor** con
filtros.

![stack](https://img.shields.io/badge/Python-FastAPI%20%2B%20SQLite-2a78d6) ![stack](https://img.shields.io/badge/Frontend-Leaflet%20%2B%20JS-2a78d6)

---

## Inicio rápido

**Opción A:** doble clic en `iniciar.bat` (crea el entorno la primera vez y abre el navegador).

**Opción B:** desde la terminal:

```powershell
.\.venv\Scripts\python.exe run.py serve
```

Se abre en <http://127.0.0.1:8000>.

### Cargar datos

Desde la app: botón **Actualizar datos** y eliges un modo:

- **Rápida** (TocToc + Yapo, ~6 min): ya traen ubicación, ideal para ver novedades seguido.
- **Completa** (los 4 portales, deptos + casas, con proyectos): más cobertura; Portal Inmobiliario es lo lento porque necesita descargar la ficha de cada aviso para ubicarlo.
- **Personalizada**: portales, comunas, tipos y profundidad a tu gusto.

**No repite trabajo:** cada combinación (portal × comuna × operación × tipo) queda registrada con su fecha y profundidad;
las que se actualizaron hace menos de lo que elijas en *"Saltar lo actualizado hace menos de…"* (24 h por defecto) se saltan.
Una actualización repetida al rato termina en segundos. Por terminal: `--saltar-horas 0` para no saltar nada.
Solo cuenta como "al día" lo que terminó bien: si el portal falló o detuviste la corrida queda **incompleta** (⚠) y se repite.
Al saltar una combinación igual se bajan las fichas que le hubieran quedado pendientes.

**Actualizar sola todos los días:** interruptor en la misma ventana, con la hora que elijas. Funciona con la app abierta; si a esa
hora estaba cerrada, se pone al día al abrirla. Revisa los 4 portales en todas las comunas (1 página por combinación), baja hasta
1.500 fichas y comprueba hasta 400 avisos antiguos por portal. Para lanzarla a mano: `run.py diaria`.

**Avisos que ya no existen:** la app entra a la ficha de los que no aparecen hace días en los listados, partiendo por las mejores
oportunidades, y da de baja los que el portal informa como terminados o pausados. Si el portal no responde, **no** se da de baja nada.
Los dados de baja salen del mapa y de los cálculos, pero se conservan en la base y vuelven solos si se republican. Los que llevan
más de 21 días sin confirmarse se marcan **Sin confirmar**, bajan de puntaje y no pueden ser "Oportunidad". Si un favorito se cae, la app avisa.

**Alertas (campana 🔔):** pon los filtros que quieras, pulsa *Crear alerta con estos filtros* y al terminar cada actualización la app
avisa una sola vez de cada aviso nuevo y de cada rebaja de 1% o más respecto del menor precio ya visto. No cuentan como novedad lo que ya
cumplía al crearla, la variación de la UF ni el mismo inmueble republicado con otro código. Los **favoritos** también se vigilan y se
guardan en la base, así que son los mismos en todos los navegadores. Opcional: aviso de escritorio, con la página abierta en otra pestaña.

**Portal roto:** al terminar cada corrida se compara lo recibido con lo habitual. Si un portal deja de responder, pide verificación
o sus avisos llegan sin m² o ubicación, aparece un ⚠ arriba con la explicación. `run.py salud` lo comprueba en vivo.

**Qué tengo y qué falta:** la pestaña muestra una matriz comuna × portal con cuántos avisos hay y cuándo se actualizó cada una
(verde < 24 h, amarillo < 7 días, rojo más antiguo, gris nunca), la cantidad de venta/arriendo por comuna (en rojo si son pocos
para estimar bien) y **sugerencias** de próximos scrapings con un botón *Ejecutar*: comunas sin datos, datos desactualizados,
comunas con pocos arriendos (rentabilidad poco confiable), portales sin usar y comunas con mucho por profundizar.
La pestaña **Historial** lista cada actualización con qué se pidió, duración y resultados.

Puedes cerrar la ventana mientras corre: arriba aparece el avance, **el mapa se recalcula solo cada ~30 s** y al terminar
un aviso te ofrece **"Ver nuevos en el mapa"** (filtro *Solo avisos nuevos*; en la vista *Puntos* se marcan con borde dorado).

O por terminal:

```powershell
# 20 comunas principales, venta y arriendo de departamentos usados, 2 páginas c/u (~4.000 avisos, ~2 h)
.\.venv\Scripts\python.exe run.py scrape --comunas core --paginas 2 --segmentos usadas

# comunas específicas, incluyendo casas
.\.venv\Scripts\python.exe run.py scrape --comunas providencia,nunoa,santiago --tipos departamento,casa --paginas 5

# TocToc: hasta 260 avisos por comuna, ya con coordenadas (20 comunas × venta+arriendo ≈ 8.000 avisos en ~2 min)
.\.venv\Scripts\python.exe run.py scrape --fuentes toctoc --comunas core --segmentos usadas,proyectos

# Yapo: ~40 avisos por comuna y página doble, ya con coordenadas
.\.venv\Scripts\python.exe run.py scrape --fuentes yapo --comunas core --segmentos usadas

# ChilePropiedades (10 avisos por página; se ubican con OpenStreetMap a partir de la dirección)
.\.venv\Scripts\python.exe run.py scrape --fuentes chilepropiedades --comunas core --segmentos usadas

# los 4 portales en paralelo
.\.venv\Scripts\python.exe run.py scrape --fuentes todas --comunas core

# proyectos nuevos (precio "desde")
.\.venv\Scripts\python.exe run.py scrape --comunas core --operaciones venta --segmentos proyectos

# actualización diaria completa, y comprobación de que los portales se siguen pudiendo leer
.\.venv\Scripts\python.exe run.py diaria
.\.venv\Scripts\python.exe run.py salud

# carpeta de datos alternativa para probar: variable de entorno RADAR_DATA
# pruebas automáticas (sin red, sobre una base temporal)
.\.venv\Scripts\python.exe -m unittest discover tests

# datos de demostración (sintéticos) para probar sin scrapear
.\.venv\Scripts\python.exe run.py demo
.\.venv\Scripts\python.exe run.py demo --borrar
```

> Conviene repetir el scraping cada 1–2 semanas: la app guarda el **historial de precios** y detecta
> **rebajas**, una de las mejores señales de negociación.

---

## Funcionalidades

| Área | Qué hace |
|---|---|
| **Mapa de calor** | Superficie continua con colores tipo semáforo: **verde = conviene invertir, rojo = no conviene**. Cuatro lentes: **Rentabilidad** (arriendo vs precio, la vista por defecto), **Oportunidades** (zonas con avisos bajo su valor de mercado), **Precio por m²** y **Seguridad**. Al pasar el mouse se ve el detalle de la zona. Los **pines numerados** marcan las 15 mejores oportunidades visibles y se actualizan al moverte. También hay vistas de celdas (filtrables por zona) y de puntos. |
| **Mapa base y lugares** | Botón **Capas**: mapa de Calles (estilo Google Maps), **Satélite** con nombres de calles, Detallado (OpenStreetMap) o Minimalista. Muestra lugares de referencia de OpenStreetMap: **metro con sus líneas de colores**, **recorridos de buses** (más grueso = más recorridos por esa calle; al pasar el mouse se ven los números), **paraderos**, malls, supermercados, parques, clínicas, colegios y universidades, con nombres al acercarse. Los recorridos de buses vienen de OpenStreetMap (solo los que están mapeados ahí, así que faltan recorridos) y se refrescan cada 30 días. |
| **Cercanía** | Distancia al metro en cada aviso, filtro "Distancia al metro" y sección **"Qué hay cerca"** en la ficha. La distancia al metro también entra al modelo de valorización. |
| **Mejores zonas** | Ranking de zonas de ~1 km según la lente activa; con un clic vas a la zona. |
| **Filtros** | Venta/arriendo, tipo, usado/proyecto, fuente, comunas, precio, precio/m², superficie, dormitorios, baños, estacionamiento, bodega, antigüedad, fecha de publicación, descuento mínimo, rentabilidad mínima, puntaje, rebajas, favoritos y búsqueda de texto. Se guardan entre sesiones. |
| **Resumen** | KPIs (medianas, P25–P75, rentabilidad, % bajo mercado), distribución de precio/m², distribución de descuentos, precio/m² por antigüedad y rentabilidad por dormitorios. |
| **Oportunidades** | Ranking ordenable por puntaje, descuento, rentabilidad, precio/m², rebaja o fecha. |
| **Alertas** | Búsquedas guardadas con novedades (nuevos, rebajas) y favoritos rebajados. |
| **Sin ubicación exacta** | Los avisos de los que solo se conoce la calle o la comuna **no se usan para calcular precios, zonas ni comparables**, pero se valoran igual y pueden ser oportunidad: pin morado (en la calle, o en el centro de la comuna), hasta 3 cupos reservados en el top 15 y filtro *Ubicación del aviso*. |
| **Seguridad y riesgos** | Nota de seguridad 0–100 y riesgos naturales por aviso, filtros propios, capas *Zonas de riesgo* y *Metro y tren futuros*, plan regulador en la ficha. Ver [Seguridad, riesgos y entorno](#seguridad-riesgos-y-entorno). |
| **Precio pagado** | Lo pedido contra lo realmente pagado en ventas parecidas de la comuna (SII), filtro *pedidos al precio pagado o menos* y evolución desde 2010. |
| **Comunas** | Tabla comparativa: mediana, diferencia vs el total, rentabilidad, % bajo mercado, oportunidades, seguridad y pedido vs pagado. Debajo, la evolución de precios de la comuna. |
| **Multi-portal** | Los avisos del mismo inmueble en distintos portales (≤40 m, ±4% de superficie y precio, mismos dormitorios) se fusionan en uno solo; la ficha muestra "También publicado en…" con el precio en cada portal. |
| **Ficha** | Valorización (precio/m² vs mercado y confianza), **calculadora de inversión** (dividendo, flujo mensual, cap rate, cash-on-cash), comparables de venta y de arriendo cercanos, historial de precio y favoritos. |
| **Exportar** | CSV con todas las métricas del resultado filtrado. |
| **Temas** | Oscuro y claro. |

## Metodología

1. **Normalización**: precio en UF con la UF del día ([mindicador.cl](https://mindicador.cl)), UF/m² sobre la superficie útil. Se descartan valores imposibles, atípicos por comuna (IQR 2,5×) y avisos que no corresponden a la tipología (p. ej. edificios completos publicados como "departamento").
2. **Modelo hedónico** por segmento (operación × tipo): regresión ridge sobre `log(UF/m²)` con efecto fijo por comuna, `log(m²)`, dormitorios, baños, estacionamientos, bodegas, antigüedad (curva cuadrática), piso, amenidades y amoblado.
3. **Ajuste espacial**: kernel gaussiano (~550 m) sobre los residuos de los vecinos, que captura el micro-barrio (metro, parques, calles). Se atenúa cuando hay pocos vecinos.
4. **Comparables directos**: mediana de los 8 avisos más cercanos (≤2 km) con ±30% de superficie y ±1 dormitorio, combinada con el modelo (hasta 33% de peso).
5. **Descuento** = precio ÷ valor estimado − 1. **Oportunidad destacada**: ≥12% bajo el mercado, al menos 1 desviación robusta bajo el segmento y confianza suficiente.
   Si solo se conoce la comuna, el aviso se compara con los parecidos de toda la comuna y se exige ≥18% y 1,3 desviaciones.
6. **Arriendo estimado**: el modelo de arriendos aplicado a cada propiedad en venta. **Rentabilidad bruta** = arriendo × 12 ÷ precio.
7. **Puntaje 0–100** (venta): 50% descuento + 30% rentabilidad + 12% rebajas + 8% tiempo publicado, ponderado por la confianza (comparables a ≤1 km, extrapolación de superficie y datos sospechosos).

> ⚠️ Es una herramienta de *screening*, no una tasación. Los avisos son precios de oferta, no de cierre.
> Antes de invertir verifica la propiedad, el título, las deudas, el reglamento de copropiedad y los valores del CBR o de una tasación bancaria.

## Seguridad, riesgos y entorno

Todo esto se muestra **aparte**: no cambia el puntaje ni qué es "Oportunidad". Se calcula solo para avisos con ubicación exacta;
los demás muestran los datos de la comuna, y los filtros de seguridad y riesgo no los esconden.

- **Seguridad (0–100, 100 = la zona más segura entre las que tienen avisos)**: 30% casos a ~500 m, 30% los mismos casos por residente
  y 40% índice de la comuna (homicidios, robos violentos, lesiones y robos a casas, promedio de 3 años). Cerca, un robo con violencia pesa 4,
  una lesión 3, un robo con fuerza 2 y un hurto 1. Los pesos son un criterio de esta app. Son casos **registrados**, no todos los delitos,
  y las zonas comerciales concentran más porque circula más gente.
- **Riesgos naturales**: inundación, remoción en masa, aluviones, quebradas, respuesta sísmica del suelo, falla San Ramón e incendios.
  *Oficial* = área de riesgo de un plan regulador; *Según estudios* = mapas regionales, o a ≤500 m de la falla; *Menor* = señal leve o cercana.
  Se evalúa el punto que publica el portal. **Que no aparezca nada no garantiza que no haya riesgo**: se confirma con el
  Certificado de Informaciones Previas de la municipalidad.
- **Pedido vs pagado**: ventas inscritas (SII), abril 2025 a marzo 2026, por comuna, nuevo/usado, antigüedad y tamaño; no distingue barrios.
  El SII mide m² construidos y los avisos m² útiles, así que lo normal es que lo pedido se vea más caro: compáralo con la "diferencia normal" de la comuna.
- **Metro y tren futuros**: estaciones en obra o proyectadas según OpenStreetMap. Los años anunciados suelen atrasarse.
- **Plan regulador**: copia de 2022 publicada por MINVU; puede haber cambiado.
- **Historia propia**: cada actualización guarda la mediana publicada por comuna (tabla `price_stats`); el gráfico aparece al juntar 2 semanas.

| Dato | Fuente | Se refresca |
|---|---|---|
| Delitos por zona, últimos 90 días | STOP, Carabineros | 7 días |
| Delitos por comuna, 2018–2025 | CEAD, vía [delincuencia_chile](https://github.com/bastianolea/delincuencia_chile) (GPL) | Fijo: `app/datos/delitos_comunas.json` |
| Riesgos, planes reguladores y población por manzana | MINVU, Centro de Estudios | 90 / 180 / 365 días |
| Precio pagado | [LucasFinanzas](https://www.lucasfinanzas.cl), con datos del SII | 30 días (la fuente publica una vez al año) |
| Estaciones futuras | OpenStreetMap | 30 días |

Se descargan solas en segundo plano a `data/entorno/`. Si una fuente falla, se sigue usando lo anterior y se reintenta a las 6 horas.

## Versión sin servidor (artifact)

`run.py exportar` crea en `artifact/` una **foto** de la app: mapa, filtros, fichas, seguridad y riesgos funcionan sin Python.
Sirve para publicarla como artifact de Claude y verla desde el celular u otro computador.

- No se actualiza sola: hay que exportar y publicar de nuevo. No trae scraping, alertas, satélite ni las fotos de los avisos.
- El mapa base se dibuja con datos de OpenStreetMap, guardados en `data/mapabase.json` (bórralo para volver a descargarlos).
- Los favoritos quedan en cada navegador. Se omite quién publica cada aviso. Es para uso personal: no la compartas públicamente.

Para ponerla en un **sitio web normal**: `run.py exportar --web` crea `version-web/` con su `index.html`; basta con subir la carpeta.

## Estructura

```
run.py                  CLI: serve | scrape | diaria | salud | demo | stats | exportar
iniciar.bat             lanzador para Windows
app/
  config.py             comunas, límites, rutas
  db.py                 SQLite: avisos, historial de precios, corridas
  uf.py                 UF del día con caché
  pois.py               lugares de OpenStreetMap (Overpass), caché 7 días en data/pois.json
  pipeline.py           orquestación del scraping + progreso
  health.py             salud de cada portal (avisa si uno se rompe)
  scheduler.py          actualización automática diaria
  alerts.py             alertas: búsquedas guardadas, novedades y favoritos (`matcher` = `applyFilters` de web/js/filters.js)
  coverage.py           qué se ha scrapeado y sugerencias
  geocode.py            direcciones → coordenadas (OpenStreetMap), con caché
  analysis.py           modelo de valorización, rentabilidad y puntaje
  entorno.py            seguridad, riesgos, plan regulador, precio pagado y metro futuro
  datos/                delitos por comuna (archivo fijo)
  demo.py               generador de datos sintéticos
  exportar.py           versión sin servidor (usa web/estatico/)
  server.py             API FastAPI + archivos estáticos
  scrapers/
    base.py             sesión HTTP que respeta robots.txt, rate limit y reintentos
    portalinmobiliario.py
    toctoc.py
    yapo.py
    chilepropiedades.py
tests/                  pruebas automáticas (unittest)
web/                    interfaz (HTML + CSS + módulos JS, sin build)
data/inmuebles.db       base de datos (se crea sola)
data/entorno/           copias locales de las fuentes de seguridad, riesgos y precios pagados
```

### API

| Endpoint | Descripción |
|---|---|
| `GET /api/data?dataset=real\|demo\|all` | Todos los avisos analizados + modelos |
| `GET /api/listing/{id}` | Ficha con comparables e historial |
| `GET /api/status` | Conteos, UF y progreso del scraping |
| `POST /api/scrape` / `POST /api/scrape/stop` | Iniciar o detener un scraping |
| `GET /api/entorno` | Delitos por comuna, precios pagados, estaciones futuras, historia propia y estado de las fuentes |
| `GET /api/riesgos` | Zonas de riesgo para el mapa |
| `GET /api/coverage` | Qué se ha scrapeado, historial y sugerencias |
| `POST /api/auto` | Activar o desactivar la actualización diaria |
| `GET/POST /api/alerts`, `PATCH/DELETE /api/alerts/{id}` | Alertas y sus novedades |
| `POST /api/alerts/read` | Marcar novedades como leídas |
| `POST /api/favs` | Agregar o quitar favoritos |
| `POST /api/gone` | De una lista de avisos, cuáles ya no están publicados |
| `POST /api/demo` / `DELETE /api/demo` | Generar o borrar los datos demo |

## Fuentes

| Fuente | Cómo se obtiene | Cobertura | Datos |
|---|---|---|---|
| **Portal Inmobiliario** | Páginas de búsqueda (48 avisos) + ficha de cada aviso | Paginación completa (`--paginas`) | Coordenadas, m², antigüedad, gastos comunes, piso, amenidades y fecha de publicación |
| **Yapo** | Payload RSC (Next.js) de la búsqueda `/bienes-raices-…/region-metropolitana-<comuna>`, 20 avisos por página | Paginación completa (2 páginas de Yapo por cada `--paginas`) | Coordenadas, m², dormitorios, baños, estacionamientos, año de construcción, piso, gastos comunes, dirección y fecha de publicación, sin descargar fichas. No distingue proyectos nuevos. |
| **ChilePropiedades** | HTML de la búsqueda `/propiedades/<op>/<tipo>/<comuna>/<página>`, 10 avisos por página, a 2 s por página (`Crawl-delay` del sitio) | Paginación completa (4 páginas por cada `--paginas`) | Precio, m², dormitorios, baños, estacionamientos, fecha, corredora y dirección. **No publica coordenadas** (su mapa usa reCAPTCHA y no se usa): la dirección se geocodifica con OpenStreetMap/Nominatim (1 consulta/s, con caché) solo si trae número; si solo se encuentra la calle, el aviso se marca como *ubicación aproximada* y no se usa como referencia para sus vecinos. Con `--fichas-opcionales`: año de construcción, gastos comunes y piso. |
| **TocToc** | JSON embebido (Next.js) de la página de búsqueda | Primeros **260 avisos** por comuna × operación × tipo | Coordenadas, m², dormitorios, baños y horas publicado; gastos comunes, estacionamiento, bodega, antigüedad, piso y amoblado **extraídos de la descripción**. Con `--fichas-opcionales`, también la fecha exacta y el año de construcción. |

> TocToc carga las páginas siguientes desde una API protegida con reCAPTCHA. **No se elude**: solo se usa el
> primer bloque de 260 avisos. Para ampliar la cobertura, combina ambas fuentes y scrapea por tipo (departamento, casa).

## Agregar otras fuentes

Crea `app/scrapers/<fuente>.py` con una clase que herede de `BaseScraper` e implemente:

- `search(operation, ptype, comuna_slug, max_pages, on_page, segment)`: genera objetos `Listing`.
- `parse_detail(html, listing)`: devuelve un dict con `lat`, `lng`, `age_years`, etc. a partir de la ficha.
- `page_state(html, listing)`: `alive`, `gone` o `unknown` (ante la duda, `unknown`: nunca se da de baja por eso).

Luego regístrala en `SCRAPERS` (`app/scrapers/__init__.py`). Todo el análisis y la interfaz funcionan sin más cambios.

## Uso responsable

El scraper respeta `robots.txt` (con soporte de comodines), espera 0,8–1,6 s entre requests **al mismo portal**
(los portales distintos se consultan en paralelo, cada uno en su hilo), alarga la pausa si un sitio responde 403/429, hace
backoff ante errores 403/429 y reutiliza las fichas descargadas durante 14 días. Revisa los términos de uso de cada portal;
úsalo para análisis personal y no redistribuyas los datos.
