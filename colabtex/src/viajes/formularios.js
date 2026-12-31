"use strict";
/* ============================================================
   Viajes — las ventanas: gasto, pago, detalle, nuevo viaje,
   invitación, «¿quién eres?», persona, cambiar la moneda e importar.

   El formulario del gasto no se repinta entero al escribir: los campos
   fijos (descripción, monto, moneda) se crean una vez y solo se
   recalculan las vistas previas y la línea de «cuadra / falta». Repintar
   en cada tecla se llevaba el foco y el teclado del celular.
   ============================================================ */
import * as C from "./calc.js";
import * as M from "./monedas.js";
import * as fb from "./fb-viajes.js";
import { S, modelo, tasaSugerida, monedasDelViaje, ir } from "./estado.js";
import { esc, $, $$, modal, confirmar, aviso, fallo, avatar, nombreHtml, plata, copiar, compartir, comprimirImagen } from "./ui.js";
import { editorBoleta, detallePersonas, textoBoleta } from "./boleta-ui.js";
import { deGasto } from "./boleta.js";
import { timeAgo } from "../util.js";

const fmt = (n, cod) => M.formato(n, cod);

/* <option> de monedas: las del viaje arriba, luego todas. */
export function opcionesMoneda(sel, destacadas = []) {
  const op = ([c, n]) => `<option value="${c}"${c === sel ? " selected" : ""}>${c} · ${esc(n)}</option>`;
  const dest = destacadas.map(c => [c, M.nombreMoneda(c)]);
  const resto = M.MONEDAS.filter(m => !destacadas.includes(m[0]));
  return (dest.length ? `<optgroup label="En este viaje">${dest.map(op).join("")}</optgroup><optgroup label="Todas">` : "") +
    resto.map(op).join("") + (dest.length ? "</optgroup>" : "");
}

const chipPersona = (p, on, extra = "") =>
  `<button type="button" class="chip-p${on ? " on" : ""}" data-pid="${esc(p.id)}" ${extra}>${avatar(p, 22)}<span translate="no">${esc(p.nombre)}</span></button>`;

/* Texto con la tasa en los dos sentidos, que es como la piensa la gente
   según de dónde venga: «1 USD = 950 CLP» y «1 CLP = 0,00105 USD». */
function lineaTasa(mon, base, tasa) {
  if (!(tasa > 0)) return "";
  const inv = Number((1 / tasa).toPrecision(4));
  return `1 ${mon} = ${String(tasa).replace(".", ",")} ${base} · 1 ${base} = ${String(inv).replace(".", ",")} ${mon}`;
}

/* ================================================================
   GASTO (nuevo, editar o duplicar)
   ================================================================ */
export function formularioGasto(tid, g0, { duplicar = false } = {}) {
  const m = modelo(tid);
  if (!m) return;
  if (g0 && !duplicar && deGasto(g0)) return editorBoleta(tid, { gasto: g0 });
  const editando = g0 && !duplicar;
  const todos = m.personas.map(p => p.id);
  let ent = {};
  try { ent = g0 && g0.entrada ? JSON.parse(g0.entrada) : {}; } catch (e) { ent = {}; }

  /* Estado del formulario. Los valores escritos se guardan como TEXTO por
     modo, para que cambiar de «Montos» a «%» y volver no borre nada. */
  const F = {
    moneda: g0 ? g0.moneda : (S.ultimaMoneda && S.ultimaMoneda[tid]) || m.base,
    cat: g0 ? g0.cat || "otros" : "otros",
    catManual: !!g0,
    tasa: g0 ? g0.tasa : null,
    pagador: m.yo || todos[0] || "",
    pv: {},
    modo: "igual",
    igual: new Set(todos),
    ajusteP: new Set(todos),
    v: { exacto: {}, porcentaje: {}, partes: {}, ajuste: {} },
    items: [],
    recibo: undefined,          // undefined = sin cambios; null = quitar; "data:" = nueva
    tieneRecibo: !!(g0 && g0.recibo && !duplicar)
  };
  if (g0) {
    const pagan = Object.keys(g0.pagan || {});
    if (ent.pagador && ent.pagador !== "varios" && m.pmap[ent.pagador]) F.pagador = ent.pagador;
    else if (pagan.length === 1) F.pagador = pagan[0];
    else { F.pagador = "varios"; for (const [p, n] of Object.entries(g0.pagan)) F.pv[p] = M.aTexto(n, g0.moneda); }
    const r = ent.r || null;
    if (r && ent.modo) {
      F.modo = ent.modo;
      if (F.modo === "igual") F.igual = new Set(r.p || []);
      else if (F.modo === "ajuste") { F.ajusteP = new Set(r.p || []); F.v.ajuste = Object.assign({}, r.v); }
      else if (F.modo === "items") F.items = (r.items || []).map(it => ({ d: it.d || "", m: String(it.m ?? ""), p: new Set(it.p || []) }));
      else F.v[F.modo] = Object.assign({}, r.v);
    } else {
      /* Un gasto importado no trae el formulario: se abre en «Montos» con
         lo que le tocó a cada uno, que es exacto. */
      const ids = Object.keys(g0.deben || {});
      const iguales = C.calcularReparto("igual", { p: ids }, g0.total, g0.moneda);
      if (iguales.ok && ids.every(p => iguales.deben[p] === g0.deben[p])) { F.modo = "igual"; F.igual = new Set(ids); }
      else { F.modo = "exacto"; for (const [p, n] of Object.entries(g0.deben || {})) F.v.exacto[p] = M.aTexto(n, g0.moneda); }
    }
  }
  if (!F.items.length) F.items = [{ d: "", m: "", p: new Set(todos) }];

  const cats = C.CATEGORIAS.map(c => `<button type="button" class="cat-op${c.id === F.cat ? " on" : ""}" data-cat="${c.id}"><span>${c.emoji}</span>${esc(c.nombre)}</button>`).join("");
  const titulo = editando ? "Editar gasto" : duplicar ? "Duplicar gasto" : "Nuevo gasto";
  const md = modal(`
    <div class="md-cab"><h3>${titulo}</h3><button class="x" data-cerrar aria-label="Cerrar">✕</button></div>
    <div class="md-cuerpo gf">
      <div class="gf-top">
        <button type="button" class="cat-btn" id="gCatBtn" title="Categoría">${C.categoria(F.cat).emoji}</button>
        <input class="inp grande" id="gDesc" placeholder="¿En qué fue? (ej.: Cena en Pucón)" maxlength="120" autocomplete="off" autofocus translate="no">
      </div>
      <div class="cat-grid" id="gCats" hidden>${cats}</div>
      <div class="gf-monto">
        <label class="mon"><span id="gMonTxt">${esc(F.moneda)}</span><select id="gMon" aria-label="Moneda">${opcionesMoneda(F.moneda, monedasDelViaje(m))}</select></label>
        <input class="inp monto" id="gMonto" inputmode="decimal" placeholder="0" autocomplete="off" aria-label="Monto">
      </div>
      <div class="tasa" id="gTasa"></div>
      <div class="gf-fecha"><label>📅 <input type="date" class="inp" id="gFecha"></label><span class="pista" id="gCatNom"></span></div>

      <div class="sec">
        <div class="sec-t">Pagó</div>
        <div class="chips" id="gPaga">${m.personas.map(p => chipPersona(p, F.pagador === p.id)).join("")}
          <button type="button" class="chip-p varios${F.pagador === "varios" ? " on" : ""}" data-pid="varios">👥 Varios</button></div>
        <div id="gVarios"></div>
      </div>

      <div class="sec">
        <div class="sec-t">Se reparte entre</div>
        <div class="seg" id="gModos">${C.MODOS.map(x => `<button type="button" data-modo="${x.id}"${x.id === F.modo ? ' class="on"' : ""}>${esc(x.nombre)}</button>`).join("")}</div>
        <div class="ayuda" id="gAyuda"></div>
        <div id="gReparto"></div>
      </div>

      <details class="sec extra" ${(g0 && (g0.nota || g0.recibo)) ? "open" : ""}>
        <summary>📝 Nota y foto de la boleta</summary>
        <textarea class="inp" id="gNota" rows="2" maxlength="1000" placeholder="Algo que convenga recordar (opcional)" translate="no"></textarea>
        <div class="recibo-fila">
          <label class="btn2 archivo">📷 ${F.tieneRecibo ? "Cambiar foto" : "Agregar foto"}<input type="file" accept="image/*" id="gFoto" hidden></label>
          <span id="gFotoEst" class="pista">${F.tieneRecibo ? "Tiene una foto guardada." : ""}</span>
          ${F.tieneRecibo ? '<button type="button" class="lnk" id="gFotoQuita">Quitar foto</button>' : ""}
        </div>
        <img id="gFotoPrev" class="recibo-prev" hidden alt="">
      </details>
    </div>
    <div class="md-pie">
      <div class="cuadre" id="gCuadre"></div>
      <button class="btn2" data-cerrar>Cancelar</button>
      <button class="btn" id="gGuardar">${editando ? "Guardar" : "Agregar"}</button>
    </div>`, { ancho: 560, clase: "md-gasto" });
  const caja = md.caja;
  const el = id => $("#" + id, caja);

  el("gDesc").value = g0 ? g0.desc : "";
  el("gMonto").value = g0 ? M.aTexto(g0.total, g0.moneda) : "";
  el("gFecha").value = g0 && !duplicar ? g0.fecha : C.hoyISO();
  el("gNota").value = g0 ? g0.nota || "" : "";

  const total = () => { const x = M.leerMonto(el("gMonto").value, F.moneda); return Number.isFinite(x) && x > 0 ? M.aMenor(x, F.moneda) : 0; };

  /* ----- categoría ----- */
  const pintaCat = () => {
    el("gCatBtn").textContent = C.categoria(F.cat).emoji;
    el("gCatNom").textContent = C.categoria(F.cat).nombre + (F.catManual ? "" : " · se elige sola por la descripción");
    $$(".cat-op", caja).forEach(b => b.classList.toggle("on", b.dataset.cat === F.cat));
  };
  el("gCatBtn").onclick = () => { el("gCats").hidden = !el("gCats").hidden; };
  el("gCats").onclick = e => {
    const b = e.target.closest(".cat-op"); if (!b) return;
    F.cat = b.dataset.cat; F.catManual = true; el("gCats").hidden = true; pintaCat();
  };
  el("gDesc").addEventListener("input", () => {
    if (F.catManual) return;
    const s = C.sugerirCategoria(el("gDesc").value);
    F.cat = s || "otros"; pintaCat();
  });
  pintaCat();

  /* ----- moneda y tasa ----- */
  const pintaTasa = () => {
    const t = el("gTasa");
    if (F.moneda === m.base) { t.hidden = true; t.innerHTML = ""; return; }
    t.hidden = false;
    if (!(F.tasa > 0)) F.tasa = tasaSugerida(m, F.moneda);
    t.innerHTML = `<span>1 ${F.moneda} =</span>
      <input class="inp" id="gTasaV" inputmode="decimal" value="${F.tasa ? String(F.tasa).replace(".", ",") : ""}" placeholder="?">
      <span>${m.base}</span>
      <button type="button" class="lnk" id="gTasaHoy" title="Usar el tipo de cambio de hoy">↻ de hoy</button>
      <span class="equiv" id="gEquiv"></span>`;
    el("gTasaV").oninput = () => { const x = Number(el("gTasaV").value.replace(/\s/g, "").replace(",", ".")); F.tasa = x > 0 ? x : null; actualizar(); };
    el("gTasaHoy").onclick = async () => {
      try {
        S.tasasHoy = await M.tasasDeHoy();
        const x = M.cruzar(S.tasasHoy.r, F.moneda, m.base);
        if (!x) throw new Error("no hay tasa para " + F.moneda);
        F.tasa = x; el("gTasaV").value = String(x).replace(".", ","); actualizar();
      } catch (e) { aviso("No se pudo obtener la tasa de hoy; escríbela a mano.", { error: true }); }
    };
  };
  el("gMon").onchange = () => {
    const antes = F.moneda;
    F.moneda = el("gMon").value;
    el("gMonTxt").textContent = F.moneda;
    if (antes !== F.moneda) F.tasa = null;
    pintaTasa(); pintaVarios(); pintaReparto(); actualizar();
  };

  /* ----- quién pagó ----- */
  el("gPaga").onclick = e => {
    const b = e.target.closest(".chip-p"); if (!b) return;
    F.pagador = b.dataset.pid;
    $$(".chip-p", el("gPaga")).forEach(x => x.classList.toggle("on", x === b));
    pintaVarios(); actualizar();
  };
  function pintaVarios() {
    const h = el("gVarios");
    if (F.pagador !== "varios") { h.innerHTML = ""; return; }
    h.innerHTML = `<div class="filas">${m.personas.map(p => `
      <label class="fila">${avatar(p, 26)}<span class="fn" translate="no">${esc(p.nombre)}</span>
        <input class="inp num" data-pv="${esc(p.id)}" inputmode="decimal" placeholder="0" value="${esc(F.pv[p.id] || "")}"></label>`).join("")}
      </div><div class="mini-cuadre" id="gPvCuadre"></div>`;
    $$("[data-pv]", h).forEach(i => i.oninput = () => { F.pv[i.dataset.pv] = i.value; actualizar(); });
  }

  /* ----- reparto ----- */
  el("gModos").onclick = e => {
    const b = e.target.closest("[data-modo]"); if (!b) return;
    F.modo = b.dataset.modo;
    $$("[data-modo]", el("gModos")).forEach(x => x.classList.toggle("on", x === b));
    pintaReparto(); actualizar();
  };
  function filaPersona(p, dentro, conInput, sufijo = "") {
    const val = (F.v[F.modo] || {})[p.id] || "";
    return `<div class="fila${dentro ? "" : " fuera"}" data-fila="${esc(p.id)}">
      ${F.modo === "igual" || F.modo === "ajuste" ? `<button type="button" class="chk${dentro ? " on" : ""}" data-chk="${esc(p.id)}" aria-label="Incluir">${dentro ? "✓" : ""}</button>` : ""}
      ${avatar(p, 26)}<span class="fn" translate="no">${esc(p.nombre)}</span>
      ${conInput ? `<span class="inp-suf"><input class="inp num" data-v="${esc(p.id)}" inputmode="decimal" placeholder="${F.modo === "ajuste" ? "±0" : "0"}" value="${esc(val)}">${sufijo ? `<i>${sufijo}</i>` : ""}</span>` : ""}
      <span class="prev" data-prev="${esc(p.id)}"></span></div>`;
  }
  function pintaReparto() {
    const h = el("gReparto");
    el("gAyuda").textContent = (C.MODOS.find(x => x.id === F.modo) || {}).ayuda || "";
    if (F.modo === "items") return pintaItems();
    const rapidos = F.modo === "igual" || F.modo === "ajuste"
      ? `<div class="rapidos"><button type="button" class="lnk" data-todos="1">Todos</button><button type="button" class="lnk" data-todos="0">Nadie</button></div>` : "";
    const suf = { porcentaje: "%", partes: "×", exacto: "", ajuste: "" }[F.modo] || "";
    h.innerHTML = rapidos + `<div class="filas">${m.personas.map(p => {
      const dentro = F.modo === "igual" ? F.igual.has(p.id) : F.modo === "ajuste" ? F.ajusteP.has(p.id) : true;
      return filaPersona(p, dentro, F.modo !== "igual", suf);
    }).join("")}</div>`;
    $$("[data-chk]", h).forEach(b => b.onclick = () => {
      const set = F.modo === "igual" ? F.igual : F.ajusteP;
      set.has(b.dataset.chk) ? set.delete(b.dataset.chk) : set.add(b.dataset.chk);
      pintaReparto(); actualizar();
    });
    /* En «iguales» tocar la fila entera marca o desmarca: con el pulgar
       el cuadradito solo era difícil de acertar. */
    if (F.modo === "igual") $$("[data-fila]", h).forEach(f => f.onclick = e => {
      if (e.target.closest("[data-chk]")) return;
      const id = f.dataset.fila; F.igual.has(id) ? F.igual.delete(id) : F.igual.add(id);
      pintaReparto(); actualizar();
    });
    $$("[data-todos]", h).forEach(b => b.onclick = () => {
      const set = F.modo === "igual" ? F.igual : F.ajusteP;
      set.clear(); if (b.dataset.todos === "1") todos.forEach(p => set.add(p));
      pintaReparto(); actualizar();
    });
    $$("[data-v]", h).forEach(i => i.oninput = () => { F.v[F.modo][i.dataset.v] = i.value; actualizar(); });
  }
  function pintaItems() {
    const h = el("gReparto");
    h.innerHTML = `<div class="items">${F.items.map((it, i) => `
      <div class="item" data-i="${i}">
        <div class="item-top">
          <input class="inp" data-id="${i}" placeholder="Ítem (ej.: pizza)" value="${esc(it.d)}" translate="no">
          <input class="inp num" data-im="${i}" inputmode="decimal" placeholder="0" value="${esc(it.m)}">
          <button type="button" class="x" data-ix="${i}" aria-label="Quitar ítem">✕</button>
        </div>
        <div class="chips peq">${m.personas.map(p => chipPersona(p, it.p.has(p.id), `data-ip="${i}"`)).join("")}</div>
      </div>`).join("")}</div>
      <button type="button" class="btn2 ancho" id="gItemMas">＋ Agregar ítem</button>
      ${editando ? "" : '<button type="button" class="btn2 ancho" id="gLeer">📷 Leer los ítems de una foto</button>'}
      <div class="filas resumen-items">${m.personas.map(p => `<div class="fila" data-fila="${esc(p.id)}">${avatar(p, 22)}<span class="fn" translate="no">${esc(p.nombre)}</span><span class="prev" data-prev="${esc(p.id)}"></span></div>`).join("")}</div>
      <div class="pista" id="gExtra"></div>`;
    $$("[data-id]", h).forEach(x => x.oninput = () => { F.items[+x.dataset.id].d = x.value; });
    $$("[data-im]", h).forEach(x => x.oninput = () => { F.items[+x.dataset.im].m = x.value; actualizar(); });
    $$("[data-ix]", h).forEach(x => x.onclick = () => { F.items.splice(+x.dataset.ix, 1); if (!F.items.length) F.items.push({ d: "", m: "", p: new Set(todos) }); pintaItems(); actualizar(); });
    $$("[data-ip]", h).forEach(b => b.onclick = () => {
      const it = F.items[+b.dataset.ip]; const id = b.dataset.pid;
      it.p.has(id) ? it.p.delete(id) : it.p.add(id);
      b.classList.toggle("on", it.p.has(id)); actualizar();
    });
    if (el("gLeer")) el("gLeer").onclick = () => { md.cerrar(); editorBoleta(tid); };
    el("gItemMas").onclick = () => {
      F.items.push({ d: "", m: "", p: new Set(todos) }); pintaItems(); actualizar();
      const ins = $$("[data-id]", h); ins[ins.length - 1].focus();
    };
  }

  /* Lo que se le pasa a calc.js: los textos leídos como números de esa moneda. */
  function entradaReparto() {
    const num = t => { const x = M.leerMonto(t, F.moneda); return Number.isFinite(x) ? x : 0; };
    const numLibre = t => { const x = Number(String(t || "").replace(/\s/g, "").replace(",", ".")); return Number.isFinite(x) ? x : 0; };
    switch (F.modo) {
      case "igual": return { p: [...F.igual].filter(p => m.pmap[p]) };
      case "ajuste": return { p: [...F.ajusteP].filter(p => m.pmap[p]), v: Object.fromEntries(Object.entries(F.v.ajuste).filter(([p]) => F.ajusteP.has(p)).map(([p, t]) => [p, num(t)])) };
      case "exacto": return { v: Object.fromEntries(Object.entries(F.v.exacto).map(([p, t]) => [p, num(t)])) };
      case "porcentaje": case "partes": return { v: Object.fromEntries(Object.entries(F.v[F.modo]).map(([p, t]) => [p, numLibre(t)])) };
      case "items": return { items: F.items.map(it => ({ d: it.d, m: num(it.m), p: [...it.p] })) };
    }
    return {};
  }
  function calcula() {
    const T = total();
    const pag = C.calcularPagan(F.pagador === "varios"
      ? Object.fromEntries(Object.entries(F.pv).map(([p, t]) => [p, (n => Number.isFinite(n) ? n : 0)(M.leerMonto(t, F.moneda))]))
      : F.pagador, T, F.moneda);
    const rep = C.calcularReparto(F.modo, entradaReparto(), T, F.moneda);
    return { T, pag, rep };
  }

  function actualizar() {
    const { T, pag, rep } = calcula();
    for (const s of $$("[data-prev]", caja)) {
      const n = rep.deben[s.dataset.prev] || 0;
      s.textContent = n ? fmt(n, F.moneda) : "—";
      s.classList.toggle("cero", !n);
    }
    const eq = el("gEquiv");
    if (eq) eq.textContent = T && F.tasa > 0 ? "≈ " + fmt(Math.round(M.deMenor(T, F.moneda) * F.tasa * 10 ** M.decimales(m.base)), m.base) : "";
    const pc = el("gPvCuadre");
    if (pc) pc.innerHTML = pag.falta === 0 ? '<span class="ok">✓ Suma el total</span>'
      : pag.falta > 0 ? `Falta asignar <b>${plata(pag.falta, F.moneda)}</b>` : `Sobran <b>${plata(-pag.falta, F.moneda)}</b>`;
    const ex = el("gExtra");
    if (ex) ex.textContent = rep.extra > 0 ? `La diferencia con el total (${fmt(rep.extra, F.moneda)}: propina, impuestos…) se reparte en proporción a lo que consumió cada uno.` : "";

    let msg = "", ok = false;
    const desc = el("gDesc").value.trim();
    if (!T) msg = "Escribe el monto";
    else if (F.moneda !== m.base && !(F.tasa > 0)) msg = "Falta el tipo de cambio";
    else if (!pag.ok) msg = F.pagador === "varios" ? "Lo que pagó cada uno no suma el total" : "Elige quién pagó";
    else if (rep.error) msg = rep.error;
    else if (!rep.ok) msg = rep.falta > 0 ? `Falta repartir ${fmt(rep.falta, F.moneda)}` : `Sobran ${fmt(-rep.falta, F.moneda)}`;
    else if (!desc) msg = "Falta la descripción";
    else { ok = true; msg = "✓ Cuadra"; }
    el("gCuadre").textContent = msg;
    el("gCuadre").className = "cuadre" + (ok ? " ok" : T ? " mal" : "");
    el("gGuardar").disabled = !ok;
    return ok;
  }
  el("gMonto").addEventListener("input", actualizar);
  el("gDesc").addEventListener("input", actualizar);
  /* Al salir del campo, «12000+3500» se vuelve «15500»: así se ve qué se va a guardar. */
  el("gMonto").addEventListener("blur", () => { const T = total(); if (T) el("gMonto").value = M.aTexto(T, F.moneda); });

  /* ----- foto ----- */
  el("gFoto").onchange = async () => {
    const f = el("gFoto").files[0]; if (!f) return;
    el("gFotoEst").textContent = "Preparando la foto…";
    try {
      F.recibo = await comprimirImagen(f);
      el("gFotoPrev").src = F.recibo; el("gFotoPrev").hidden = false;
      el("gFotoEst").textContent = `Lista (${Math.round(F.recibo.length * 0.75 / 1024)} KB).`;
    } catch (e) { el("gFotoEst").textContent = e.message; }
  };
  if (el("gFotoQuita")) el("gFotoQuita").onclick = () => { F.recibo = null; el("gFotoEst").textContent = "La foto se quitará al guardar."; el("gFotoPrev").hidden = true; };

  /* ----- guardar ----- */
  el("gGuardar").onclick = async () => {
    if (!actualizar()) return;
    const { T, pag, rep } = calcula();
    const gid = editando ? g0.id : fb.nuevoGastoId(tid);
    const nota = el("gNota").value.trim();
    const conRecibo = F.recibo === undefined ? F.tieneRecibo : !!F.recibo;
    const g = {
      tipo: "gasto", desc: el("gDesc").value.trim().slice(0, 120), cat: F.cat,
      total: T, moneda: F.moneda, tasa: F.moneda === m.base ? 1 : Number(F.tasa),
      fecha: el("gFecha").value || C.hoyISO(),
      pagan: pag.pagan, deben: rep.deben, modo: F.modo,
      entrada: JSON.stringify({ modo: F.modo, r: entradaReparto(), pagador: F.pagador }).slice(0, 8000),
      por: editando ? g0.por || S.user.uid : S.user.uid,
      at: editando ? g0.at || Date.now() : Date.now()
    };
    if (nota) g.nota = nota.slice(0, 1000);
    if (conRecibo) g.recibo = true;
    if (editando) { g.editadoPor = S.user.uid; g.editado = Date.now(); }
    el("gGuardar").disabled = true;
    try {
      await fb.guardarGasto(tid, gid, g);
      if (F.recibo !== undefined) await fb.guardarRecibo(tid, gid, F.recibo).catch(e => fallo("La foto no se guardó", e));
      S.ultimaMoneda = Object.assign({}, S.ultimaMoneda, { [tid]: F.moneda });
      fb.actividad(tid, S.user, `${editando ? "editó" : "agregó"} «${g.desc}» (${fmt(T, F.moneda)})`, editando ? "editar" : "gasto", gid);
      md.cerrar();
      aviso(editando ? "Gasto actualizado" : "Gasto agregado ✓");
    } catch (e) { el("gGuardar").disabled = false; fallo("No se pudo guardar", e); }
  };
  el("gDesc").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); el("gMonto").focus(); } });

  pintaTasa(); pintaVarios(); pintaReparto(); actualizar();
  if (!S.tasasHoy && F.moneda !== m.base) M.tasasDeHoy().then(t => { S.tasasHoy = t; if (!(F.tasa > 0)) { pintaTasa(); actualizar(); } }).catch(() => {});
}

/* ================================================================
   PAGO entre dos personas («saldar»)
   ================================================================ */
export function formularioPago(tid, pre = {}) {
  const m = modelo(tid);
  if (!m) return;
  const g0 = pre.gasto || null;
  const P = {
    de: g0 ? Object.keys(g0.pagan)[0] : pre.de || m.yo || (m.personas[0] || {}).id,
    para: g0 ? Object.keys(g0.deben)[0] : pre.para || (m.personas.find(p => p.id !== (pre.de || m.yo)) || {}).id,
    moneda: g0 ? g0.moneda : pre.moneda || m.base,
    tasa: g0 ? g0.tasa : null
  };
  const md = modal(`
    <div class="md-cab"><h3>${g0 ? "Editar pago" : "Registrar un pago"}</h3><button class="x" data-cerrar aria-label="Cerrar">✕</button></div>
    <div class="md-cuerpo gf">
      <p class="pista" style="margin-top:0">Cuando alguien le devuelve plata a otro (transferencia, efectivo). No es un gasto del viaje: solo mueve los saldos.</p>
      <div class="sec"><div class="sec-t">Paga</div><div class="chips" id="pDe">${m.personas.map(p => chipPersona(p, p.id === P.de)).join("")}</div></div>
      <div class="flecha">⬇</div>
      <div class="sec"><div class="sec-t">Recibe</div><div class="chips" id="pPara">${m.personas.map(p => chipPersona(p, p.id === P.para)).join("")}</div></div>
      <div class="gf-monto">
        <label class="mon"><span id="pMonTxt">${esc(P.moneda)}</span><select id="pMon" aria-label="Moneda">${opcionesMoneda(P.moneda, monedasDelViaje(m))}</select></label>
        <input class="inp monto" id="pMonto" inputmode="decimal" placeholder="0" autofocus>
      </div>
      <div class="tasa" id="pTasa"></div>
      <div class="gf-fecha"><label>📅 <input type="date" class="inp" id="pFecha"></label></div>
      <textarea class="inp" id="pNota" rows="2" maxlength="300" placeholder="Nota (opcional): «por transferencia»" translate="no"></textarea>
    </div>
    <div class="md-pie"><div class="cuadre" id="pCuadre"></div>
      <button class="btn2" data-cerrar>Cancelar</button><button class="btn" id="pGuardar">${g0 ? "Guardar" : "Registrar pago"}</button></div>`, { ancho: 480 });
  const caja = md.caja, el = id => $("#" + id, caja);
  el("pMonto").value = g0 ? M.aTexto(g0.total, g0.moneda) : pre.monto ? M.aTexto(pre.monto, P.moneda) : "";
  el("pFecha").value = g0 ? g0.fecha : C.hoyISO();
  el("pNota").value = g0 ? g0.nota || "" : "";
  const elige = (host, campo) => el(host).onclick = e => {
    const b = e.target.closest(".chip-p"); if (!b) return;
    P[campo] = b.dataset.pid;
    $$(".chip-p", el(host)).forEach(x => x.classList.toggle("on", x === b));
    actualizar();
  };
  elige("pDe", "de"); elige("pPara", "para");
  const total = () => { const x = M.leerMonto(el("pMonto").value, P.moneda); return x > 0 ? M.aMenor(x, P.moneda) : 0; };
  const pintaTasa = () => {
    const t = el("pTasa");
    if (P.moneda === m.base) { t.hidden = true; return; }
    t.hidden = false;
    if (!(P.tasa > 0)) P.tasa = tasaSugerida(m, P.moneda);
    t.innerHTML = `<span>1 ${P.moneda} =</span><input class="inp" id="pTasaV" inputmode="decimal" value="${P.tasa ? String(P.tasa).replace(".", ",") : ""}"><span>${m.base}</span>`;
    el("pTasaV").oninput = () => { const x = Number(el("pTasaV").value.replace(",", ".")); P.tasa = x > 0 ? x : null; actualizar(); };
  };
  el("pMon").onchange = () => { P.moneda = el("pMon").value; el("pMonTxt").textContent = P.moneda; P.tasa = null; pintaTasa(); actualizar(); };
  function actualizar() {
    const T = total();
    let msg = "", ok = false;
    if (!P.de || !P.para) msg = "Elige quién paga y quién recibe";
    else if (P.de === P.para) msg = "Tienen que ser dos personas distintas";
    else if (!T) msg = "Escribe el monto";
    else if (P.moneda !== m.base && !(P.tasa > 0)) msg = "Falta el tipo de cambio";
    else { ok = true; msg = `${m.nombre(P.de)} → ${m.nombre(P.para)}: ${fmt(T, P.moneda)}`; }
    el("pCuadre").textContent = msg;
    el("pCuadre").className = "cuadre" + (ok ? " ok" : "");
    el("pGuardar").disabled = !ok;
    return ok;
  }
  el("pMonto").addEventListener("input", actualizar);
  el("pGuardar").onclick = async () => {
    if (!actualizar()) return;
    const T = total();
    const gid = g0 ? g0.id : fb.nuevoGastoId(tid);
    const g = {
      tipo: "pago", desc: "Pago", cat: "pago", total: T, moneda: P.moneda,
      tasa: P.moneda === m.base ? 1 : Number(P.tasa), fecha: el("pFecha").value || C.hoyISO(),
      pagan: { [P.de]: T }, deben: { [P.para]: T },
      por: g0 ? g0.por || S.user.uid : S.user.uid, at: g0 ? g0.at || Date.now() : Date.now()
    };
    const nota = el("pNota").value.trim();
    if (nota) g.nota = nota.slice(0, 1000);
    if (g0) { g.editadoPor = S.user.uid; g.editado = Date.now(); }
    el("pGuardar").disabled = true;
    try {
      await fb.guardarGasto(tid, gid, g);
      fb.actividad(tid, S.user, `${g0 ? "editó un pago" : "registró un pago"}: ${m.nombre(P.de)} → ${m.nombre(P.para)} (${fmt(T, P.moneda)})`, "pago", gid);
      md.cerrar();
      aviso(g0 ? "Pago actualizado" : "Pago registrado 💸");
    } catch (e) { el("pGuardar").disabled = false; fallo("No se pudo guardar", e); }
  };
  pintaTasa(); actualizar();
}

/* ================================================================
   DETALLE de un gasto o pago (con comentarios)
   ================================================================ */
export function detalleGasto(tid, gid) {
  const m = modelo(tid);
  const g = m && m.gastos.find(x => x.id === gid);
  if (!g) return;
  const esPago = g.tipo === "pago";
  const cat = C.categoria(g.cat);
  const conv = g.moneda !== m.base ? C.enMoneda(g, m.base) : null;
  const quien = uid => { const p = m.personas.find(x => x.uid === uid); return p ? p.nombre : "alguien"; };
  const lista = (mapa, convertido) => Object.entries(mapa).sort((a, b) => b[1] - a[1]).map(([p, n]) => `
    <div class="fila">${avatar(m.pmap[p], 26)}<span class="fn">${nombreHtml(m.pmap[p])}${p === m.yo ? ' <i class="tu">tú</i>' : ""}</span>
      <span class="monto-f">${plata(n, g.moneda)}${conv ? `<small>${plata(convertido[p] || 0, m.base)}</small>` : ""}</span></div>`).join("");
  let ent = {}; try { ent = JSON.parse(g.entrada || "{}"); } catch (e) { /* */ }
  const bol = deGasto(g);
  const items = ent.modo === "items" && ent.r && ent.r.items ? ent.r.items.filter(i => i.m > 0) : [];
  const md = modal(`
    <div class="md-cab det-cab">
      <span class="det-ico">${esPago ? "💸" : cat.emoji}</span>
      <div class="det-tit"><h3 translate="no">${esPago ? `${esc(m.nombre(Object.keys(g.pagan)[0]))} → ${esc(m.nombre(Object.keys(g.deben)[0]))}` : esc(g.desc)}</h3>
        <span class="pista">${esPago ? "Pago" : esc(cat.nombre)} · ${esc(C.fechaLarga(g.fecha))}</span></div>
      <button class="x" data-cerrar aria-label="Cerrar">✕</button></div>
    <div class="md-cuerpo">
      <div class="det-total">${plata(g.total, g.moneda)}${conv ? `<small>≈ ${plata(conv.total, m.base)} · ${esc(lineaTasa(g.moneda, m.base, g.tasa))}</small>` : ""}</div>
      ${esPago ? "" : `<div class="sec-t">Pagó</div><div class="filas">${lista(g.pagan, conv && conv.pagan)}</div>
      ${bol && !conv ? "" : `<div class="sec-t">Le toca a cada uno <span class="pista">· ${esc((C.MODOS.find(x => x.id === g.modo) || { nombre: "montos" }).nombre.toLowerCase())}</span></div><div class="filas">${lista(g.deben, conv && conv.deben)}</div>`}`}
      ${bol ? `<div class="sec-t">🧾 Lo de cada uno</div>${detallePersonas(bol, m)}<button class="btn2 ancho" id="dComp">📤 Compartir el detalle</button>` : ""}
      ${items.length ? `<details class="sec"><summary>🧾 ${items.length} ítems</summary><div class="filas">${items.map(i => `<div class="fila"><span class="fn" translate="no">${esc(i.d || "Ítem")}</span><span class="pista" translate="no">${esc((i.p || []).map(m.nombre).join(", "))}</span><span class="monto-f">${plata(M.aMenor(i.m, g.moneda), g.moneda)}</span></div>`).join("")}</div></details>` : ""}
      ${g.nota ? `<div class="nota-g" translate="no">${esc(g.nota)}</div>` : ""}
      ${g.recibo ? '<div class="recibo-det" id="dRecibo"><span class="pista">Cargando la foto…</span></div>' : ""}
      <div class="pista meta-g">Agregado por <span translate="no">${esc(quien(g.por))}</span> ${esc(timeAgo(g.at))}${g.editado ? ` · editado por <span translate="no">${esc(quien(g.editadoPor))}</span> ${esc(timeAgo(g.editado))}` : ""}</div>
      <div class="sec-t">💬 Comentarios</div>
      <div id="dComs" class="coms"></div>
      <form id="dComForm" class="com-form"><input class="inp" id="dCom" maxlength="1000" placeholder="Escribe un comentario…" translate="no"><button class="btn">Enviar</button></form>
    </div>
    <div class="md-pie">
      <button class="btn2 peligro-t" id="dBorrar">🗑 Borrar</button>
      <span class="grow"></span>
      ${esPago ? "" : '<button class="btn2" id="dDup" title="Crear otro igual">⧉ Duplicar</button>'}
      <button class="btn" id="dEditar">✎ Editar</button>
    </div>`, { ancho: 520, alCerrar: () => offComs() });
  const caja = md.caja, el = id => $("#" + id, caja);
  const offComs = fb.watchComentarios(tid, gid, coms => {
    el("dComs").innerHTML = coms.length ? coms.map(c => `
      <div class="com"><b translate="no">${esc(c.nombre || "?")}</b> <span class="pista">${esc(timeAgo(c.at))}</span>
        ${c.uid === S.user.uid || m.esDueno ? `<button class="x peq" data-cid="${esc(c.id)}" aria-label="Borrar comentario">✕</button>` : ""}
        <div translate="no">${esc(c.texto)}</div></div>`).join("") : '<div class="pista">Nadie ha comentado todavía.</div>';
    $$("[data-cid]", caja).forEach(b => b.onclick = () => fb.borrarComentario(tid, gid, b.dataset.cid).catch(e => fallo("No se pudo borrar", e)));
  });
  el("dComForm").onsubmit = async e => {
    e.preventDefault();
    const t = el("dCom").value.trim(); if (!t) return;
    el("dCom").value = "";
    try {
      await fb.comentar(tid, gid, S.user, t);
      fb.actividad(tid, S.user, `comentó en «${esPago ? "un pago" : g.desc}»: ${t.slice(0, 80)}`, "comentario", gid);
    } catch (err) { fallo("No se pudo comentar", err); }
  };
  if (g.recibo) fb.leerRecibo(tid, gid).then(d => {
    const h = el("dRecibo"); if (!h) return;
    if (d && /^data:image\//.test(d)) {
      h.innerHTML = `<img src="${esc(d)}" alt="Foto de la boleta" class="recibo-img">`;
      h.querySelector("img").onclick = () => modal(`<img src="${esc(d)}" alt="" style="width:100%;display:block;border-radius:8px"><div class="md-pie"><button class="btn2" data-cerrar>Cerrar</button></div>`, { ancho: 900 });
    } else h.innerHTML = '<span class="pista">La foto no está disponible.</span>';
  }).catch(() => { const h = el("dRecibo"); if (h) h.innerHTML = '<span class="pista">No se pudo cargar la foto.</span>'; });
  el("dEditar").onclick = () => { md.cerrar(); esPago ? formularioPago(tid, { gasto: g }) : formularioGasto(tid, g); };
  if (el("dComp")) el("dComp").onclick = () => compartir(g.desc, textoBoleta(g, bol, m));
  if (el("dDup")) el("dDup").onclick = () => { md.cerrar(); formularioGasto(tid, g, { duplicar: true }); };
  el("dBorrar").onclick = async () => {
    if (!await confirmar("¿Borrar?", `Se borrará <b translate="no">${esc(esPago ? "este pago" : g.desc)}</b> para todos los del viaje.`, { si: "Borrar", peligro: true })) return;
    const copia = Object.assign({}, g); delete copia.id;
    const foto = g.recibo ? await fb.leerRecibo(tid, gid).catch(() => null) : null;
    try {
      await fb.borrarGasto(tid, gid);
      fb.actividad(tid, S.user, `borró «${esPago ? "un pago" : g.desc}» (${fmt(g.total, g.moneda)})`, "borrar");
      md.cerrar();
      aviso("Borrado", {
        accion: "Deshacer", ms: 8000, alAccion: async () => {
          try {
            await fb.guardarGasto(tid, gid, copia);
            if (foto) await fb.guardarRecibo(tid, gid, foto);
            fb.actividad(tid, S.user, `recuperó «${esPago ? "un pago" : g.desc}»`, "gasto", gid);
          } catch (e) { fallo("No se pudo recuperar", e); }
        }
      });
    } catch (e) { fallo("No se pudo borrar", e); }
  };
}

/* ================================================================
   NUEVO VIAJE / EDITAR DATOS DEL VIAJE
   ================================================================ */
const EMOJIS = ["🧳", "🏖️", "🏔️", "🏕️", "✈️", "🚗", "🚌", "🚢", "🌎", "🗺️", "🏝️", "🎿", "🌋", "🏙️", "🎉", "🍷", "⛺", "🚴", "🎒", "🐧"];

export function formularioViaje(tid) {
  const m = tid ? modelo(tid) : null;
  const meta = m ? m.meta : { emoji: "🧳", moneda: "CLP" };
  let emoji = meta.emoji || "🧳";
  const md = modal(`
    <div class="md-cab"><h3>${m ? "Datos del viaje" : "Nuevo viaje"}</h3><button class="x" data-cerrar aria-label="Cerrar">✕</button></div>
    <div class="md-cuerpo gf">
      <div class="emojis" id="vEmojis">${EMOJIS.map(e => `<button type="button" class="${e === emoji ? "on" : ""}">${e}</button>`).join("")}</div>
      <label class="campo">Nombre<input class="inp grande" id="vNombre" maxlength="80" placeholder="Ej.: Sur de Chile 2027" autofocus translate="no"></label>
      <div class="dos">
        <label class="campo">Desde<input type="date" class="inp" id="vDesde"></label>
        <label class="campo">Hasta<input type="date" class="inp" id="vHasta"></label>
      </div>
      ${m ? "" : `<label class="campo">Moneda del viaje<select class="inp" id="vMon">${opcionesMoneda(meta.moneda, ["CLP", "USD", "EUR", "ARS", "BRL", "PEN"])}</select>
        <span class="pista">Los saldos se calculan en esta moneda. Cada gasto puede ir en la suya (dólares, euros…): se convierte con el tipo de cambio del día, que puedes ajustar.</span></label>`}
      <label class="campo">Presupuesto total (opcional)<input class="inp" id="vPres" inputmode="decimal" placeholder="Ej.: 1.500.000"></label>
      ${m ? "" : `<label class="campo">¿Quiénes van? <span class="pista">(además de ti; separa con comas)</span>
        <input class="inp" id="vGente" placeholder="Ana, Beto, Carla" translate="no">
        <span class="pista">No necesitan cuenta: los puedes agregar ahora y, si quieren, se unen después con el enlace y eligen quiénes son.</span></label>`}
      <label class="campo">Nota (opcional)<textarea class="inp" id="vNota" rows="2" maxlength="500" translate="no"></textarea></label>
    </div>
    <div class="md-pie"><span class="grow"></span><button class="btn2" data-cerrar>Cancelar</button><button class="btn" id="vOk">${m ? "Guardar" : "Crear viaje"}</button></div>`, { ancho: 500 });
  const caja = md.caja, el = id => $("#" + id, caja);
  el("vNombre").value = meta.nombre || "";
  el("vDesde").value = meta.desde || "";
  el("vHasta").value = meta.hasta || "";
  el("vNota").value = meta.nota || "";
  const monPres = () => (m ? m.base : el("vMon").value);
  if (meta.presupuesto) el("vPres").value = M.aTexto(meta.presupuesto, monPres());
  el("vEmojis").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    emoji = b.textContent;
    $$("button", el("vEmojis")).forEach(x => x.classList.toggle("on", x === b));
  };
  el("vOk").onclick = async () => {
    const nombre = el("vNombre").value.trim();
    if (!nombre) { el("vNombre").focus(); aviso("Ponle un nombre al viaje"); return; }
    const desde = el("vDesde").value, hasta = el("vHasta").value;
    if (desde && hasta && hasta < desde) { aviso("La fecha de vuelta es anterior a la de ida", { error: true }); return; }
    const presTxt = el("vPres").value.trim();
    const pres = presTxt ? M.leerMonto(presTxt, monPres()) : 0;
    if (presTxt && !(pres > 0)) { aviso("El presupuesto no es un número", { error: true }); return; }
    const datos = {
      nombre: nombre.slice(0, 80), emoji,
      desde: desde || undefined, hasta: hasta || undefined,
      nota: el("vNota").value.trim().slice(0, 500) || undefined,
      presupuesto: pres > 0 ? M.aMenor(pres, monPres()) : undefined
    };
    el("vOk").disabled = true;
    try {
      if (m) {
        await fb.guardarMeta(tid, datos);
        fb.actividad(tid, S.user, "cambió los datos del viaje", "viaje");
        md.cerrar(); aviso("Guardado ✓");
      } else {
        const gente = el("vGente").value.split(/[,;\n]+/).map(s => s.trim()).filter(Boolean).slice(0, 40);
        const meta2 = { moneda: el("vMon").value };
        for (const [k, v] of Object.entries(datos)) if (v !== undefined) meta2[k] = v;
        const nuevo = await fb.crearViaje(meta2, S.user, [...new Set(gente)]);
        md.cerrar();
        ir({ vista: "viaje", tid: nuevo });
        aviso("¡Viaje creado! Invita a los demás con el botón «Invitar» 🎉", { ms: 6000 });
      }
    } catch (e) { el("vOk").disabled = false; fallo("No se pudo guardar", e); }
  };
}

/* ================================================================
   INVITAR
   ================================================================ */
export async function invitar(tid) {
  const m = modelo(tid);
  if (!m) return;
  let token = m.meta.token;
  if (!token) {
    try { token = await fb.crearInvitacion(tid, m.meta, S.user); }
    catch (e) { fallo("No se pudo crear el enlace", e); return; }
  }
  const url = () => `${location.origin}${location.pathname}#/unir/${token}`;
  const esBoleta = m.meta.tipo === "boleta";
  const texto = () => esBoleta ? `Esta es la cuenta de «${m.meta.nombre}», con lo que le toca a cada uno 🧾` : `¡Únete a «${m.meta.nombre}» para dividir los gastos del viaje! ${m.meta.emoji || "🧳"}`;
  const md = modal(`
    <div class="md-cab"><h3>${esBoleta ? "Invitar a ver la boleta" : "Invitar al viaje"}</h3><button class="x" data-cerrar aria-label="Cerrar">✕</button></div>
    <div class="md-cuerpo">
      <p class="txt">${esBoleta ? "Manda este enlace a los de la mesa. Al abrirlo inician sesión, eligen quiénes son y ven su parte." : "Manda este enlace a quien vaya contigo. Al abrirlo inicia sesión con Google, entra al viaje y elige quién es en la lista."}</p>
      <div class="enlace"><input class="inp" id="iUrl" readonly><button class="btn" id="iCopiar">Copiar</button></div>
      <div class="botones-inv">
        <a class="btn2 wa" id="iWa" target="_blank" rel="noopener">🟢 WhatsApp</a>
        <button class="btn2" id="iShare">📤 Compartir…</button>
      </div>
      <p class="pista">Cualquiera que tenga el enlace puede entrar. Si se filtró, genera uno nuevo: el anterior deja de funcionar (los que ya entraron siguen dentro).</p>
      <div class="dos"><button class="lnk" id="iNuevo">↻ Generar un enlace nuevo</button><button class="lnk peligro-t" id="iOff">Desactivar el enlace</button></div>
    </div>`, { ancho: 480 });
  const caja = md.caja, el = id => $("#" + id, caja);
  const pinta = () => {
    el("iUrl").value = url();
    el("iWa").href = "https://wa.me/?text=" + encodeURIComponent(texto() + "\n" + url());
  };
  pinta();
  el("iUrl").onclick = () => el("iUrl").select();
  el("iCopiar").onclick = () => copiar(url());
  el("iShare").onclick = () => compartir(m.meta.nombre, texto(), url());
  el("iNuevo").onclick = async () => {
    try { token = await fb.crearInvitacion(tid, m.meta, S.user, token); pinta(); aviso("Enlace nuevo listo; el anterior ya no sirve"); }
    catch (e) { fallo("No se pudo", e); }
  };
  el("iOff").onclick = async () => {
    try { await fb.desactivarInvitacion(tid, token); md.cerrar(); aviso("Enlace desactivado: nadie más puede entrar con él"); }
    catch (e) { fallo("No se pudo", e); }
  };
}

/* ================================================================
   ¿QUIÉN ERES? (al entrar con el enlace, o desde el aviso del viaje)
   ================================================================ */
export function elegirPersona(tid) {
  const m = modelo(tid);
  if (!m || m.yo) return;
  const libres = m.personas.filter(p => !p.uid);
  const md = modal(`
    <div class="md-cab"><h3>¿Quién eres en «<span translate="no">${esc(m.meta.nombre)}</span>»?</h3><button class="x" data-cerrar aria-label="Cerrar">✕</button></div>
    <div class="md-cuerpo">
      ${libres.length ? `<p class="txt">Si alguien ya te agregó al viaje, elige tu nombre: los gastos que ya te anotaron pasan a ser tuyos.</p>
      <div class="lista-elegir">${libres.map(p => `<button class="elegir" data-pid="${esc(p.id)}">${avatar(p, 34)}<span translate="no">${esc(p.nombre)}</span><span class="pista">Soy yo →</span></button>`).join("")}</div>
      <div class="o">o</div>` : ""}
      <div class="enlace"><input class="inp" id="eNombre" maxlength="60" translate="no"><button class="btn" id="eNuevo">${libres.length ? "No estoy, agregarme" : "Agregarme al viaje"}</button></div>
    </div>`, { ancho: 460 });
  const caja = md.caja, el = id => $("#" + id, caja);
  el("eNombre").value = S.user.name;
  $$("[data-pid]", caja).forEach(b => b.onclick = async () => {
    try {
      await fb.vincularPersona(tid, b.dataset.pid, S.user.uid);
      fb.actividad(tid, S.user, `se unió al viaje como ${m.nombre(b.dataset.pid)}`, "persona");
      md.cerrar(); aviso(`¡Listo, eres ${m.nombre(b.dataset.pid)}! 👋`);
    } catch (e) { fallo("No se pudo", e); }
  });
  el("eNuevo").onclick = async () => {
    const n = el("eNombre").value.trim(); if (!n) return;
    try {
      await fb.agregarPersona(tid, { nombre: n.slice(0, 60), uid: S.user.uid, color: fb.COLORES[m.personas.length % fb.COLORES.length] });
      fb.actividad(tid, S.user, "se unió al viaje", "persona");
      md.cerrar(); aviso("¡Bienvenido al viaje! 👋");
    } catch (e) { fallo("No se pudo", e); }
  };
}

/* ================================================================
   PERSONA: agregar o editar (nombre, color, datos para transferir)
   ================================================================ */
export function formularioPersona(tid, pid) {
  const m = modelo(tid);
  if (!m) return;
  const p = pid ? m.pmap[pid] : null;
  let color = p ? p.color : fb.COLORES[m.personas.length % fb.COLORES.length];
  const usada = p && m.gastos.some(g => (g.pagan && g.pagan[pid]) || (g.deben && g.deben[pid]));
  const otros = m.personas.filter(x => x.id !== pid);
  const md = modal(`
    <div class="md-cab"><h3>${p ? "Editar persona" : "Agregar persona"}</h3><button class="x" data-cerrar aria-label="Cerrar">✕</button></div>
    <div class="md-cuerpo gf">
      <label class="campo">Nombre<input class="inp grande" id="ppNom" maxlength="60" autofocus translate="no"></label>
      <div class="sec-t">Color</div>
      <div class="colores" id="ppCol">${fb.COLORES.map(c => `<button type="button" data-c="${c}" style="background:${c}" class="${c === color ? "on" : ""}" aria-label="Color"></button>`).join("")}</div>
      <label class="campo">Datos para transferirle (opcional)
        <textarea class="inp" id="ppPago" rows="3" maxlength="300" placeholder="Banco, tipo de cuenta, número, RUT, correo… o un alias / CVU" translate="no"></textarea>
        <span class="pista">Aparecen junto a «quién le paga a quién» y en el resumen para WhatsApp.</span></label>
      ${p && p.uid ? `<p class="pista">🔗 Vinculada a una cuenta${p.uid === S.user.uid ? " (la tuya)" : ""}.
        ${p.uid === S.user.uid || m.esDueno ? '<button type="button" class="lnk" id="ppDesv">Desvincular</button>' : ""}</p>` : ""}
      ${p && otros.length ? `<details class="sec"><summary>Fusionar con otra persona</summary>
        <p class="pista">Si está repetida (alguien entró con el enlace y se agregó de nuevo), pasa todos sus gastos a la otra y la borra.</p>
        <div class="enlace"><select class="inp" id="ppFus">${otros.map(o => `<option value="${esc(o.id)}">${esc(o.nombre)}</option>`).join("")}</select>
        <button type="button" class="btn2" id="ppFusOk">Fusionar</button></div></details>` : ""}
    </div>
    <div class="md-pie">
      ${p ? `<button class="btn2 peligro-t" id="ppBorrar" ${usada ? 'disabled title="Tiene gastos: no se puede borrar (puedes fusionarla con otra)"' : ""}>🗑 Quitar</button>` : ""}
      <span class="grow"></span><button class="btn2" data-cerrar>Cancelar</button><button class="btn" id="ppOk">${p ? "Guardar" : "Agregar"}</button></div>`, { ancho: 440 });
  const caja = md.caja, el = id => $("#" + id, caja);
  el("ppNom").value = p ? p.nombre : "";
  el("ppPago").value = p ? p.pago || "" : "";
  el("ppCol").onclick = e => {
    const b = e.target.closest("[data-c]"); if (!b) return;
    color = b.dataset.c; $$("[data-c]", caja).forEach(x => x.classList.toggle("on", x === b));
  };
  el("ppOk").onclick = async () => {
    const nombre = el("ppNom").value.trim();
    if (!nombre) { el("ppNom").focus(); return; }
    const datos = { nombre: nombre.slice(0, 60), color, pago: el("ppPago").value.trim().slice(0, 300) };
    try {
      if (p) { await fb.guardarPersona(tid, pid, datos); if (p.nombre !== datos.nombre) fb.actividad(tid, S.user, `cambió el nombre de ${p.nombre} a ${datos.nombre}`, "persona"); }
      else { if (!datos.pago) delete datos.pago; await fb.agregarPersona(tid, datos); fb.actividad(tid, S.user, `agregó a ${datos.nombre}`, "persona"); }
      md.cerrar();
    } catch (e) { fallo("No se pudo guardar", e); }
  };
  if (el("ppDesv")) el("ppDesv").onclick = async () => {
    try { await fb.desvincularPersona(tid, pid); md.cerrar(); aviso("Desvinculada"); } catch (e) { fallo("No se pudo", e); }
  };
  if (el("ppBorrar")) el("ppBorrar").onclick = async () => {
    if (!await confirmar("¿Quitar a esta persona?", `<b translate="no">${esc(p.nombre)}</b> dejará de aparecer en el viaje.`, { si: "Quitar", peligro: true })) return;
    try { await fb.borrarPersona(tid, pid); fb.actividad(tid, S.user, `quitó a ${p.nombre}`, "persona"); md.cerrar(); } catch (e) { fallo("No se pudo", e); }
  };
  if (el("ppFusOk")) el("ppFusOk").onclick = async () => {
    const dest = el("ppFus").value;
    if (!await confirmar("¿Fusionar?", `Todos los gastos de <b translate="no">${esc(p.nombre)}</b> pasarán a <b translate="no">${esc(m.nombre(dest))}</b>, y ${esc(p.nombre)} se quitará del viaje.`, { si: "Fusionar", peligro: true })) return;
    try { await fusionar(m, pid, dest); md.cerrar(); aviso("Fusionadas ✓"); } catch (e) { fallo("No se pudo fusionar", e); }
  };
}

async function fusionar(m, de, a) {
  const cambios = {};
  const mueve = mapa => {
    if (!mapa || !mapa[de]) return mapa;
    const n = Object.assign({}, mapa);
    n[a] = (n[a] || 0) + n[de]; delete n[de];
    return n;
  };
  for (const g of m.gastos) {
    if (!(g.pagan && g.pagan[de]) && !(g.deben && g.deben[de]) && !(g.entrada || "").includes(de)) continue;
    const n = Object.assign({}, g); delete n.id;
    n.pagan = mueve(g.pagan); n.deben = mueve(g.deben);
    /* Un pago de alguien a sí mismo no significa nada: se descarta. */
    if (n.tipo === "pago" && Object.keys(n.pagan)[0] === Object.keys(n.deben)[0]) { cambios[g.id] = null; continue; }
    if (n.entrada) n.entrada = n.entrada.split(JSON.stringify(de)).join(JSON.stringify(a));
    cambios[g.id] = n;
  }
  await fb.guardarVarios(m.tid, cambios);
  const p = m.pmap[de];
  if (p.uid && p.uid === S.user.uid && !m.pmap[a].uid) {
    await fb.desvincularPersona(m.tid, de);
    await fb.vincularPersona(m.tid, a, S.user.uid);
  }
  await fb.borrarPersona(m.tid, de);
  fb.actividad(m.tid, S.user, `fusionó a ${p.nombre} con ${m.nombre(a)}`, "persona");
}

/* ================================================================
   CAMBIAR LA MONEDA DEL VIAJE
   ================================================================ */
export function cambiarMoneda(tid) {
  const m = modelo(tid);
  if (!m) return;
  const md = modal(`
    <div class="md-cab"><h3>Cambiar la moneda del viaje</h3><button class="x" data-cerrar aria-label="Cerrar">✕</button></div>
    <div class="md-cuerpo gf">
      <p class="txt">Ahora es <b>${m.base}</b>. Los gastos no cambian: solo se recalcula su equivalencia con la tasa que pongas aquí.</p>
      <label class="campo">Nueva moneda<select class="inp" id="cmMon">${opcionesMoneda("", monedasDelViaje(m).filter(c => c !== m.base))}</select></label>
      <div class="tasa"><span id="cmUno">1 ? =</span><input class="inp" id="cmTasa" inputmode="decimal"><span>${m.base}</span></div>
    </div>
    <div class="md-pie"><span class="grow"></span><button class="btn2" data-cerrar>Cancelar</button><button class="btn" id="cmOk">Cambiar</button></div>`, { ancho: 460 });
  const caja = md.caja, el = id => $("#" + id, caja);
  const sugerir = async () => {
    const n = el("cmMon").value;
    el("cmUno").textContent = `1 ${n} =`;
    const fija = m.gastos.find(g => g.moneda === n);
    let t = m.tasas[n] || null;
    if (!t) { try { S.tasasHoy = S.tasasHoy || await M.tasasDeHoy(); t = M.cruzar(S.tasasHoy.r, n, m.base); } catch (e) { t = fija ? fija.tasa : null; } }
    el("cmTasa").value = t ? String(t).replace(".", ",") : "";
  };
  el("cmMon").onchange = sugerir; sugerir();
  el("cmOk").onclick = async () => {
    const n = el("cmMon").value;
    const x = Number(el("cmTasa").value.replace(",", "."));
    if (!(x > 0)) { aviso("Escribe la tasa", { error: true }); return; }
    const u = {};
    for (const g of m.gastos) u[`viajes/${tid}/gastos/${g.id}/tasa`] = g.moneda === n ? 1 : M.redondeaTasa(g.tasa / x);
    for (const [c, t] of Object.entries(m.tasas)) u[`viajes/${tid}/tasas/${c}`] = c === n ? null : M.redondeaTasa(t / x);
    u[`viajes/${tid}/meta/moneda`] = n;
    if (m.meta.presupuesto) u[`viajes/${tid}/meta/presupuesto`] = Math.round(M.deMenor(m.meta.presupuesto, m.base) / x * 10 ** M.decimales(n));
    try {
      await fb.actualizar(u);
      fb.actividad(tid, S.user, `cambió la moneda del viaje de ${m.base} a ${n}`, "viaje");
      md.cerrar(); aviso(`Ahora el viaje se cuenta en ${n}`);
    } catch (e) { fallo("No se pudo cambiar", e); }
  };
}

/* ================================================================
   IMPORTAR DESDE SPLITWISE
   ================================================================ */
export function importarSplitwise(tid) {
  const m = modelo(tid);
  if (!m) return;
  const md = modal(`
    <div class="md-cab"><h3>Importar desde Splitwise</h3><button class="x" data-cerrar aria-label="Cerrar">✕</button></div>
    <div class="md-cuerpo">
      <p class="txt">En Splitwise, abre el grupo → ⚙ Ajustes → <b>Exportar como hoja de cálculo</b>. Sube aquí ese archivo .csv: se traen todos los gastos y pagos, con los mismos saldos.</p>
      <label class="btn2 archivo ancho">📄 Elegir archivo .csv<input type="file" accept=".csv,text/csv" id="swArch" hidden></label>
      <div id="swPrev"></div>
    </div>
    <div class="md-pie"><span class="grow"></span><button class="btn2" data-cerrar>Cancelar</button><button class="btn" id="swOk" disabled>Importar</button></div>`, { ancho: 540 });
  const caja = md.caja, el = id => $("#" + id, caja);
  let datos = null;
  el("swArch").onchange = async () => {
    const f = el("swArch").files[0]; if (!f) return;
    try {
      datos = C.leerSplitwise(await f.text());
      const asign = datos.personas.map(n => {
        const igual = m.personas.find(p => p.nombre.trim().toLowerCase() === n.trim().toLowerCase());
        return `<div class="fila"><span class="fn" translate="no">${esc(n)}</span><span>→</span>
          <select class="inp" data-sw="${esc(n)}"><option value="">＋ Nueva persona</option>${m.personas.map(p => `<option value="${esc(p.id)}"${igual && igual.id === p.id ? " selected" : ""}>${esc(p.nombre)}</option>`).join("")}</select></div>`;
      }).join("");
      el("swPrev").innerHTML = `<p class="ok-txt">✓ ${datos.gastos.length} movimientos (${datos.gastos.filter(g => g.pago).length} pagos). ¿Quién es quién?</p><div class="filas">${asign}</div>`;
      el("swOk").disabled = false;
    } catch (e) { el("swPrev").innerHTML = `<p class="mal-txt">${esc(e.message)}</p>`; el("swOk").disabled = true; }
  };
  el("swOk").onclick = async () => {
    if (!datos) return;
    el("swOk").disabled = true;
    try {
      const mapa = {};
      let i = m.personas.length;
      for (const s of $$("[data-sw]", caja)) {
        mapa[s.dataset.sw] = s.value || await fb.agregarPersona(tid, { nombre: s.dataset.sw.slice(0, 60), color: fb.COLORES[i++ % fb.COLORES.length] });
      }
      if (!S.tasasHoy) { try { S.tasasHoy = await M.tasasDeHoy(); } catch (e) { /* */ } }
      const lote = {};
      let n = 0, sinTasa = 0;
      for (const g of datos.gastos) {
        const netos = {};
        for (const [nom, v] of Object.entries(g.netos)) netos[mapa[nom]] = (netos[mapa[nom]] || 0) + M.aMenor(v, g.moneda);
        const r = C.desdeNetos(M.aMenor(g.costo, g.moneda), netos);
        if (!r) continue;
        let tasa = g.moneda === m.base ? 1 : (m.tasas[g.moneda] || (S.tasasHoy && M.cruzar(S.tasasHoy.r, g.moneda, m.base)));
        if (!(tasa > 0)) { sinTasa++; tasa = 1; }
        const pago = g.pago && Object.keys(r.pagan).length === 1 && Object.keys(r.deben).length === 1;
        lote[fb.nuevoGastoId(tid)] = {
          tipo: pago ? "pago" : "gasto", desc: (pago ? "Pago" : g.desc).slice(0, 120), cat: pago ? "pago" : C.categoriaSplitwise(g.catTxt),
          total: r.total, moneda: g.moneda, tasa, fecha: g.fecha, pagan: r.pagan, deben: r.deben,
          modo: "exacto", nota: "Importado de Splitwise", por: S.user.uid, at: Date.now() + n++
        };
      }
      await fb.guardarVarios(tid, lote);
      fb.actividad(tid, S.user, `importó ${n} movimientos desde Splitwise`, "gasto");
      md.cerrar();
      aviso(`Importados ${n} movimientos ✓` + (sinTasa ? ` (${sinTasa} sin tipo de cambio: revísalos)` : ""), { ms: 7000 });
    } catch (e) { el("swOk").disabled = false; fallo("No se pudo importar", e); }
  };
}
