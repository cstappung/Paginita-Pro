/* Leaflet como global `L`, igual que en la app original (que lo cargaba
   desde unpkg con un <script>). Va primero en radar-main.js: estatico.js y
   map.js usan `L` apenas se evalúan. */
import L from "leaflet";
window.L = L;
