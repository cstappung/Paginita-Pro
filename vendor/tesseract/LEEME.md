Lector de texto en imágenes (OCR) que corre en el navegador: tesseract.js 7.0.0,
tesseract.js-core 7 (solo la versión SIMD + LSTM) y el modelo de español
`@tesseract.js-data/spa` 4.0.0_best_int. Licencia Apache 2.0 (LICENSE).

Lo usa Viajes para leer boletas sin servidor (`colabtex/src/viajes/lector.js`) y
se carga solo al leer una foto (~6 MB). Para actualizar: `npm i tesseract.js
tesseract.js-core @tesseract.js-data/spa` en una carpeta aparte y copiar los
mismos archivos.
