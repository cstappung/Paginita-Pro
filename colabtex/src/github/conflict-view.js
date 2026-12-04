"use strict";
/* ============================================================
   ColabTeX ⇄ GitHub — los conflictos dentro del editor

   Cada bloque <<<<<<< … ======= … >>>>>>> se pinta en dos colores (verde:
   lo de ColabTeX; azul: lo de GitHub) y su primera línea lleva tres
   botones: aceptar uno, el otro o ambos. Es una edición normal del
   editor, así que pasa por Yjs y la ve todo el equipo; y se puede
   deshacer con Ctrl+Z como cualquier otra.

   Solo DECORA (como visual.js): con un documento sin marcas no hace nada.
   El widget va al final de la línea y no como bloque: CodeMirror no deja
   que un ViewPlugin ponga widgets de bloque.
   ============================================================ */
import { ViewPlugin, Decoration, WidgetType, EditorView } from "@codemirror/view";
import { conflictBlocks, MARK_OURS } from "./merge.js";

function resolveAt(view, from, choice) {
  const bl = conflictBlocks(view.state.doc.toString()).find(b => b.from === from);
  if (!bl) return;
  const insert = choice === "ours" ? bl.ours : choice === "theirs" ? bl.theirs : bl.ours + bl.theirs;
  view.dispatch({ changes: { from: bl.from, to: bl.to, insert }, userEvent: "input.resolve", scrollIntoView: true });
  view.focus();
}

class Acciones extends WidgetType {
  constructor(from, readOnly) { super(); this.from = from; this.readOnly = readOnly; }
  eq(o) { return o.from === this.from && o.readOnly === this.readOnly; }
  toDOM(view) {
    const w = document.createElement("span");
    w.className = "cm-gh-acts";
    if (this.readOnly) { w.textContent = "conflicto"; return w; }
    for (const [choice, label, title] of [
      ["ours", "✓ ColabTeX", "Quedarse con la versión de ColabTeX (verde)"],
      ["theirs", "✓ GitHub", "Quedarse con la versión de GitHub (azul)"],
      ["both", "✓ Ambas", "Dejar las dos, primero la de ColabTeX"]
    ]) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "cm-gh-act cm-gh-act-" + choice;
      b.textContent = label;
      b.title = title;
      b.onmousedown = e => { e.preventDefault(); e.stopPropagation(); resolveAt(view, this.from, choice); };
      w.appendChild(b);
    }
    return w;
  }
  ignoreEvent() { return true; }
}

function build(view) {
  const doc = view.state.doc;
  const text = doc.toString();
  if (text.indexOf(MARK_OURS) < 0) return Decoration.none;
  const readOnly = view.state.readOnly;
  const out = [];
  const lines = (from, to, cls) => {
    for (let pos = from; pos < to;) {
      const l = doc.lineAt(pos);
      out.push(Decoration.line({ class: cls }).range(l.from));
      pos = l.to + 1;
    }
  };
  for (const bl of conflictBlocks(text)) {
    const first = doc.lineAt(bl.from);
    out.push(Decoration.line({ class: "cm-gh-mark cm-gh-mark-ours" }).range(first.from));
    out.push(Decoration.widget({ widget: new Acciones(bl.from, readOnly), side: 1 }).range(first.to));
    lines(bl.oursFrom, bl.sep, "cm-gh-ours");
    out.push(Decoration.line({ class: "cm-gh-mark" }).range(doc.lineAt(bl.sep).from));
    lines(bl.theirsFrom, bl.theirsTo, "cm-gh-theirs");
    out.push(Decoration.line({ class: "cm-gh-mark cm-gh-mark-theirs" }).range(doc.lineAt(bl.theirsTo).from));
  }
  return Decoration.set(out, true);
}

const plugin = ViewPlugin.fromClass(class {
  constructor(view) { this.decorations = build(view); }
  update(u) { if (u.docChanged || u.startState.readOnly !== u.state.readOnly) this.decorations = build(u.view); }
}, { decorations: v => v.decorations });

const tema = EditorView.baseTheme({
  ".cm-gh-ours": { backgroundColor: "rgba(46,160,67,0.16)" },
  ".cm-gh-theirs": { backgroundColor: "rgba(56,139,253,0.16)" },
  ".cm-gh-mark": { backgroundColor: "rgba(127,127,127,0.20)", fontWeight: "600", opacity: "0.85" },
  ".cm-gh-mark-ours": { backgroundColor: "rgba(46,160,67,0.32)" },
  ".cm-gh-mark-theirs": { backgroundColor: "rgba(56,139,253,0.32)" },
  ".cm-gh-acts": { marginLeft: "12px", fontFamily: "system-ui, sans-serif", fontSize: "11px", fontWeight: "600" },
  ".cm-gh-act": {
    margin: "0 3px", padding: "0 7px", height: "18px", lineHeight: "16px", borderRadius: "9px", cursor: "pointer",
    border: "1px solid rgba(127,127,127,0.5)", background: "rgba(255,255,255,0.85)", color: "#1f2933", font: "inherit"
  },
  ".cm-gh-act-ours": { borderColor: "#2ea043" },
  ".cm-gh-act-theirs": { borderColor: "#388bfd" },
  ".cm-gh-act:hover": { filter: "brightness(0.92)" }
});

export const conflictView = [plugin, tema];
