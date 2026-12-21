// para_templates.js — aggregates paragraph generators; returns { id: () => string }
const { buildA } = require('./para_partA');
const { buildB } = require('./para_partB');

// decorate catalog references: say which table row (and column family) a value comes from
function citeText(s, V, id) {
  if (typeof s !== 'string' || !s.includes('(tabelul A.')) return s;
  const orig = s;
  const lastMatch = (re, before) => { const m = [...before.matchAll(re)].pop(); return m ? m[0] : null; };
  const allTips = (re) => [...new Set([...orig.matchAll(re)].map(m => m[0]))];
  const list = (arr) => arr.length <= 1 ? arr[0] : arr.slice(0, -1).join(', ') + ' \u0219i ' + arr[arr.length - 1];
  const decorate = (table, build) => {
    const key = `(tabelul A.${table})`;
    let idx = s.indexOf(key);
    while (idx >= 0) {
      const rep = build(s.slice(0, idx));
      if (!rep) break;
      s = s.slice(0, idx) + rep + s.slice(idx + key.length);
      idx = s.indexOf(key, idx + rep.length);
    }
  };
  // servomotoare: toate rândurile numite în paragraf; discul de frână e doar al motorului Z
  decorate('2', before => {
    if (/Jfr/.test(before.slice(-40))) return `(tabelul A.2, rândul ${V.motZ.tip}, singurul cu frână)`;
    const tips = allTips(/SM-\d\d-\d{3}/g);
    if (!tips.length) return null;
    return `(tabelul A.2, ${tips.length === 1 ? 'rândul' : 'rândurile'} ${list(tips)})`;
  });
  // reductoare planetare: rândul RP-060; coloana după numărul de trepte, dacă se vede în text
  decorate('4', before => {
    const near = before.slice(-260);
    const st = /dou\u0103 trepte/.test(near) ? 'dou\u0103 trepte' : /o treapt\u0103/.test(near) ? 'o treapt\u0103' : null;
    return `(tabelul A.4, rândul RP-060${st ? ', coloana pentru ' + st : ''})`;
  });
  // șuruburi cu bile: rândurile numite; altfel rândul axei (Z până la 260, Y până la 344)
  decorate('6', () => {
    const tips = allTips(/\u0218B \d+\u00D7\d+/g);
    if (tips.length) return `(tabelul A.6, ${tips.length === 1 ? 'rândul' : 'rândurile'} ${list(tips)})`;
    const def = id <= 260 ? V.surub.tip : (id <= 344 && V.axY.tip === 'SB' ? V.axY.surub.tip : null);
    return def ? `(tabelul A.6, rândul ${def})` : null;
  });
  // coeficienți de rezemare/flambaj (numai când textul chiar îi citează)
  decorate('7', before => /fn\s*=|fk\s*=|rezemare|flambaj|\u00EEncastrat/.test(before.slice(-300))
    ? `(tabelul A.7, rândul \u201E\u00EEncastrat\u2013rezemat\u201D)`
    : null);
  // curele AT10: rândul curelei numite (Fadm, csp, m′, b)
  decorate('8', before => {
    const m = lastMatch(/AT10-\d+/g, before);
    return `(tabelul A.8, rândul ${m || V.belt_X})`;
  });
  // servoconvertoare: rândul convertorului numit (IN, Imax, Rmin, Pbr, Udc)
  decorate('9', before => {
    const m = lastMatch(/SC-\d{3}-\d/g, before);
    return `(tabelul A.9, rândul ${m || V.conv_ales.tip})`;
  });
  // encoderul absolut
  decorate('11', () => `(tabelul A.11, rândul EA-20-12)`);
  return s;
}

// Section numbers in the supplied AETRI guide, pp. 38–43.
function guide(text,id) {
  const refs = {1:1,2:1,3:2,4:3,5:4,6:5,7:id<=344?5:7,8:6,9:8,10:9,11:10,12:11};
  return text.replace(/A\.1[–-]A\.2/g,'A.1').replace(/A\.(\d+)/g, (m,n)=>refs[n]?'A'+refs[n]:m)
    .replace(/tabelele A1\b/g,'secțiunea A1').replace(/tabelul A(\d+)/g,'catalogul A$1')
    .replace(/\*\*/g,'').replace(/\*Inerțiile la arborele pinionului\*/g,'Inerțiile la arborele pinionului');
}

function build(V) {
  const t = {};
  buildA(V, t);
  buildB(V, t);
  require('./report_text')(V,t);
  for (const k of Object.keys(t)) {
    const fn = t[k];
    t[k] = () => guide(citeText(fn(), V, Number(k)), Number(k));
  }
  return t;
}

module.exports = { build };
