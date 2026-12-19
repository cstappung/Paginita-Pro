/* ============================================================
   Radar — «Mis propiedades»: los favoritos de la cuenta con su nota,
   su precio de hoy y si bajó desde que se guardaron. Lo propio de
   Paginita (la app original solo filtraba el mapa por favoritos).
   ============================================================ */
import { state, priceNat } from "./state.js";
import { favIds, notaDe } from "./nube.js";
import { showDetail } from "./main.js";
import { esc, fmtUF, fmtCLP, fmtPctSigned, fmtPct, isNum, srcLabel } from "./util.js";

const $ = (s) => document.querySelector(s);

function vigente(id) {
  if (state.byId.has(id)) return state.byId.get(id);
  return state.all.find((l) => (l.also || []).some((a) => a.id === id)) || null;
}

export function abrirNotas() {
  const modal = $("#modal-notas");
  modal.hidden = false;
  if (!modal.dataset.listo) {
    modal.dataset.listo = "1";
    modal.addEventListener("click", (e) => { if (e.target === modal || e.target.closest("[data-close]")) modal.hidden = true; });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") modal.hidden = true; });
  }
  pintar();
}

function pintar() {
  const body = $("#notas-body");
  const ids = favIds();
  if (!ids.length) {
    body.innerHTML = `<div class="empty">Todavía no sigues ninguna propiedad.<br>Abre una en el mapa y pulsa la estrella ☆: queda guardada en tu cuenta,
      con una nota tuya, y te avisamos en la campana 🔔 si baja de precio.</div>`;
    return;
  }
  const filas = ids.map((id) => ({ id, l: vigente(id), nota: notaDe(id) }));
  body.innerHTML = `<p class="note" style="margin-top:0">Lo que guardas aquí solo lo ves tú, en cualquier computador o celular con tu cuenta.</p>` +
    filas.map(({ id, l, nota }) => l ? `
    <div class="opp rd-fav" data-id="${esc(l.id)}">
      <div style="min-width:0">
        <div class="opp-title" translate="no">${esc(l.title || "Aviso")}</div>
        <div class="opp-sub" translate="no">${esc([l.barrio, l.comuna].filter(Boolean).join(" · "))} · <span class="src-tag">${esc(srcLabel(l.src))}</span></div>
        <div class="opp-meta"><span>${l.area ? Math.round(l.area) + " m²" : ""}</span><span>${l.dorms ?? "?"}D/${l.baths ?? "?"}B</span>
          ${isNum(l.disc) ? `<span class="${l.disc < 0 ? "disc-neg" : "disc-pos"}">${fmtPctSigned(l.disc, 0)} vs mercado</span>` : ""}
          ${l.op === "venta" && l.gy ? `<span>Rent. ${fmtPct(l.gy, 1)}</span>` : ""}
          ${l.drop ? `<span class="pill below">Bajó de precio</span>` : ""}</div>
        ${nota ? `<div class="rd-fav-nota" translate="no">📝 ${esc(nota)}</div>` : ""}
      </div>
      <div class="opp-right"><span class="opp-price">${l.op === "venta" ? fmtUF(priceNat(l)) : fmtCLP(priceNat(l))}</span></div>
    </div>` : `
    <div class="opp rd-fav rd-fav-ido">
      <div style="min-width:0"><div class="opp-title">Ya no está publicada</div>
        <div class="opp-sub" translate="no">${esc(id)}</div>
        ${nota ? `<div class="rd-fav-nota" translate="no">📝 ${esc(nota)}</div>` : ""}</div>
    </div>`).join("");
  body.querySelectorAll(".rd-fav[data-id]").forEach((el) => (el.onclick = () => {
    $("#modal-notas").hidden = true;
    showDetail(el.dataset.id);
  }));
}
