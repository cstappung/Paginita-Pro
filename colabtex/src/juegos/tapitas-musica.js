/* «Fiesta en la tribuna»: el tema de Fútbol Tapitas, original. Do mayor, 126:
 * bombo y palmas de estadio, un bajo que salta y una melodía de bronces
 * hecha para corearla. Va aparte de `temas.js` para que la práctica lleve
 * solo esta canción y no el cancionero entero (90 KB). Los acordes se
 * escriben una vez por compás y de ahí salen el bajo y el acompañamiento. */
const ESC = { C: ["C2", "G2", "C3"], G: ["G1", "D2", "G2"], Am: ["A1", "E2", "A2"], F: ["F1", "C2", "F2"], Em: ["E2", "B2", "E3"], Dm: ["D2", "A2", "D3"] };
const bajo = cs => cs.split(" ").map(c => { const [r, q, o] = ESC[c]; return `${r}*2 . ${r} ${o} . ${q}*2 ${r}*2 . ${q} ${o} . ${q} ${r}`; }).join(" ");
const arp = cs => cs.split(" ").map(c => `. . ${c} . . ${c}*2 . . . ${c} . ${c}*2 . .`).join(" ");
const sec = (cs, lead, bat) => ({ lead, bajo: bajo(cs), arp: arp(cs), bat });
export const TAPITAS = {
  bpm: 126,
  lead: { onda: "saw", filtro: 2600, desafina: 7, vol: 0.13, vib: 0.007, sus: 0.72, eco: { fb: 0.22, mezcla: 0.2 } },
  bajo: { onda: "tri", vol: 0.24 }, arp: { onda: "p25", vol: 0.05, oct: 4, paso: 0.03, sus: 0.5 }, bat: { vol: 0.33 },
  secciones: {
    I: { lead: "", bajo: "C2*2 .*14", arp: "", bat: "K...c...K...c.c. K...c.c.K.c.c.TT K...c...K...c.c. K.c.c.c.TTTTttxT" },
    A: sec("C G Am F", "E5*3 G5*3 E5*2 C5*2 D5*2 E5*4 D5*3 B4*3 D5*2 G5*4 .*2 G5*2 A5*3 G5*3 E5*2 C5*2 E5*2 A5*4 G5*2 F5*2 E5*2 F5*2 A5*4 .*4", "k.hhc.hkk.hkc.hh"),
    a: sec("C G F G", "E5*3 G5*3 E5*2 C5*2 D5*2 E5*4 D5*3 B4*3 D5*2 G5*4 .*2 G5*2 A5*3 C6*3 A5*2 F5*2 A5*2 C6*4 B5*2 A5*2 G5*2 A5*2 B5*4 D6*4", "k.hhc.hkk.hkc.hh k.hhc.hkk.hkc.hh k.hhc.hkk.hkc.hh k.hhc.hkkTTtcTTx"),
    B: sec("F G Em Am", "A5*2 . A5 C6*4 A5*2 F5*2 A5*4 B5*2 . B5 D6*4 B5*2 G5*2 B5*4 G5*2 . G5 B5*4 G5*2 E5*2 G5*4 E6*4 D6*2 C6*2 B5*2 A5*2 C6*4", "k.hTc.hkkThkc.hT"),
    b: sec("F G C C", "A5*2 C6*2 F6*4 E6*2 D6*2 C6*4 D6*4 B5*2 D6*2 G6*4 .*4 E6*2 . E6 C6*2 E6*2 G6*4 E6*4 C6*2 . C6 G5*2 C6*2 C6*4 .*4", "k.hTc.hkkThkc.hT k.hTc.hkkThkc.hT k.hTc.hkkThkc.hT c.c.c.ccTTtTTtTx"),
    P: { ...sec("Am F C G", ".*8 A5 . A5 . C6*2 A5*2 .*8 A5 . A5 . F5*2 A5*2 .*8 G5 . G5 . E5*2 G5*2 .*8 B5 . B5 . D6*4", "K.TtcTt.K.TtcTtT"), arp: "" },
    p: { ...sec("Dm F G G", ".*8 F5 . F5 . A5*2 D6*2 .*8 A5 . A5 . C6*2 F6*2 D6*2 B5*2 G5*2 B5*2 D6*2 G6*2 D6*4 G5 A5 B5 C6 D6*2 B5*2 D6*4 G6*4", "K.TtcTt.K.TtcTtT K.TtcTt.K.TtcTtT K.TtcTt.K.TtcTtT cTcTcTcTssssTTxx") }
  },
  orden: "I A a B b A a P p A+2 a+2 B+2 b+2"
};
