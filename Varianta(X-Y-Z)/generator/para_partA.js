// para_partA.js — paragraph generators, cover + intro + §1 + §2.1–2.4 (ids 6–394)
// Static paragraphs (no data dependency) are omitted; the validator treats them as no-op.
const { f, fN, fi } = require('./templates');
const CAT = require('./data/catalog.json');
const MIN = '\u2212';                       // minus sign U+2212, used in prose/tables
const fp = (x, d) => f(x, d).replace('-', MIN);
const fiS = x => {                          // integer, regular-space grouping (prose)
  let s = Math.round(Math.abs(x)).toString();
  if (s.length >= 5) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (x < 0 ? MIN : '') + s;
};
const fiN = x => {                          // integer, NBSP grouping (used in id 251)
  let s = Math.round(Math.abs(x)).toString();
  if (s.length >= 5) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  return (x < 0 ? MIN : '') + s;
};

function buildA(V, t) {
  const inp = V.inp, D = V.D, Y = V.axY, X = V.axX;
  const kZ = V.kinZ, kY = V.kinY, kX = V.kinX;
  const mZ = V.motZ, mY = V.motY, mX = V.motX;
  const vmax5 = Number(kZ.vmax.toFixed(5));
  const E2 = '\u00B2', E3 = '\u00B3', M4 = '\u207B\u2074', M3 = '\u207B\u00B3', M2 = '\u207B\u00B2';

  // ---------- cover / task ----------
  t[6] = () => `Proiectarea acționării electrice și a sistemului de comandă ale unui robot industrial portal (X\u2013Y\u2013Z) cu trei axe pentru manipularea pieselor cu masa de ${fN(inp.mp)} kg, în ciclul „ridică și așază”`;
  t[7] = () => `Varianta ${inp.varianta}`;
  t[19] = () => `Sarcina proiectului (fișa individuală, varianta ${inp.varianta})`;
  t[20] = () => `Tema: Proiectarea acționării electrice și a sistemului de comandă ale unui robot industrial portal (X\u2013Y\u2013Z) cu trei axe pentru manipularea pieselor cu masa de ${fN(inp.mp)} kg, în ciclul „ridică și așază”, conform părții comune a caietului de sarcini.`;

  // ---------- intro / §1 ----------
  // id 31 (lanțurile cinematice) — static belt text in the template: belt variants keep it
  // verbatim (rebuild skipped), v15 gets the fișa's actual transmission chains
  const chainTxt = (A, who) => A.tip === 'SB' ? `servomotor \u2192 cupl\u0103 elastic\u0103 \u2192 \u0219urub cu bile \u2192 piuli\u021B\u0103 fixat\u0103 pe ${who}`
    : A.tip === 'CR' ? `servomotor \u2192 reductor planetar \u2192 pinion \u2192 cremalier\u0103 fixat\u0103 pe grinda portalului`
    : `servomotor \u2192 reductor planetar \u2192 roat\u0103 din\u021Bat\u0103 \u2192 curea din\u021Bat\u0103 AT10 fixat\u0103 de ${who}`;
  const cwTxt = inp.alpha >= 1 ? `complet masa moart\u0103 (\u03B1 = ${fN(inp.alpha)})` : inp.alpha === 0.5 ? 'jum\u0103tate din masa moart\u0103' : `${f(inp.alpha * 100, 0)} % din masa moart\u0103`;
  t[31] = () => `Lan\u021Burile cinematice: axa X \u2014 ${chainTxt(V.axX, 'c\u0103rucior')}; axa Y \u2014 ${chainTxt(V.axY, 'c\u0103ruciorul Y')}; axa Z \u2014 servomotor cu fr\u00E2n\u0103 \u2192 cupl\u0103 \u2192 \u0219urub cu bile (motorul sus) \u2192 sanie, cu contragreutate pe rol\u0103 care echilibreaz\u0103 ${cwTxt}. Stivuirea axelor (tabelul 1.1): Z mi\u0219c\u0103 sania, prehensorul, piesa \u0219i contragreutatea; Y mi\u0219c\u0103 \u00EEn plus c\u0103ruciorul Y; X mi\u0219c\u0103 totul, inclusiv grinda.`;
  t[24] = () => `Robotul preia o cutie de ${fN(inp.mp)} kg în punctul A și o depune în B, la aceeași înălțime. Deplasările orizontale sunt de ${fN(inp.SX)} m pe X și ${fN(inp.SY)} m pe Y. Repetabilitatea cerută este de ±${fN(inp.ds)} mm. Axa X folosește ${V.axX.tip === 'CR' ? 'o cremalieră cu pinion' : 'o curea dințată'}, iar axa Y folosește ${V.axY.tip === 'SB' ? 'un șurub cu bile' : 'o curea dințată'}. Pe Z, șurubul cu bile deplasează ansamblul vertical. Contragreutatea compensează ${fN(100*inp.alpha)} % din greutatea ansamblului fără piesă.`;
  t[28] = () => `Robotul are configurație carteziană de tip portal (fig. 1.1): pe două șine paralele fixate pe stâlpi se deplasează căruciorul X, care poartă grinda transversală Y; pe grindă se deplasează căruciorul Y, care poartă axa verticală Z cu prehensorul. Spațiul de lucru este un paralelipiped de ${fN(inp.SX)} × ${fN(inp.SY)} × ${fN(inp.hZ)} m. Prehensorul este cu vacuum, pentru cutii de carton, cu senzor de vacuum („piesă prinsă”).`;
  t[36] = () => `Ciclul (fig. 1.2): coborârea Z (gol) la A; prindere (${fN(inp.tp)} s); ridicare cu piesă; deplasarea simultană X (${fN(inp.SX)} m în ${fN(inp.tX)} s) și Y (${fN(inp.SY)} m în ${fN(inp.tY)} s) spre B \u2014 durata deplasării este timpul cel mai lung, ${fN(inp.tX)} s, axa Y terminând cu ${f(inp.tX - inp.tY, 1)} s mai devreme; coborâre la B; eliberare (${fN(inp.tp)} s); ridicare în gol; întoarcere simultană X\u2013Y.`;
  t[42] = () => `unde: tZ = ${fN(inp.tZ)} s \u2014 timpul unei mișcări a axei Z, care se repetă de patru ori pe ciclu (fișa individuală); tX = ${fN(inp.tX)} s \u2014 timpul mișcării axei X (fișa individuală); tY = ${fN(inp.tY)} s \u2014 timpul mișcării axei Y (fișa individuală); dintre cele două se ia cel mai lung, pentru că axele pornesc împreună și deplasarea durează cât axa mai lentă; tp = ${fN(inp.tp)} s \u2014 pauza de prindere, respectiv de eliberare (fișa individuală).`;
  t[46] = () => `unde: 3600 \u2014 numărul de secunde dintr-o oră; Tc = ${fN(V.Tc,4)} s \u2014 timpul ciclului (§1.2). ${V.N_min === null ? `Cu ciclul de ${fN(V.Tc,4)} s, productivitatea de ${fi(V.N_cicluri)} cicluri/oră este cea care definește regimul intermitent de încălzire al motoarelor (cap. 2\u20133); cerințe cantitative de productivitate nu sunt trecute în fișa individuală.` : V.N_cicluri >= 350 ? 'Rezultatul este peste cerința tehnologului de 350 de cicluri/h ✓.' : 'Rezultatul este sub cerința tehnologului de 350 de cicluri/h ✗; revenim la acest punct în concluzii (§6).'}`;
  t[53] = () => `unde: max(tX, tY) = ${fN(inp.tX)} s \u2014 durata deplasării A\u2013B, dată de axa mai lentă, X (fișa individuală); tp = ${fN(inp.tp)} s \u2014 pauza de prindere/eliberare (fișa individuală). Cele două durate intră în fazele de menținere ale diagramei de sarcină a axei Z (§2.6). Suma verifică ciclul: 4 · ${fN(inp.tZ)} + 2 · ${fN(V.thold_p,4)} = ${fN(V.Tc,4)} s.`;
  t[55] = () => {
    const redTxt = [
      V.axX.tip === 'CD' ? 'pe axa X cureaua dințată cu reductor, a cărei elasticitate se verifică în §2.4' : V.axX.tip === 'CR' ? 'pe axa X cremaliera cu pinion (Îndrumar §2.6.3)' : 'pe axa X șurubul cu bile',
      V.axY.tip === 'SB' ? 'pe axa Y șurubul cu bile, verificat în §2.4 la turație critică și la flambaj' : V.axY.tip === 'CD' ? 'pe axa Y cureaua dințată' : 'pe axa Y cremaliera',
    ].join(', iar ');
    const jocTxt = (V.axY.tip === 'CD' ? 'jocul reductoarelor X și Y se vede direct la prehensor' : 'jocul reductorului X se vede direct la prehensor') + (V.axX.tip === 'CD' ? ' și se adună cu elasticitatea curelei' : '');
    return `Mișcare: profil trapezoidal cu treimi egale; accelerația la prehensor ≤ ${fN(inp.aadm)} m/s${E2} (cutia de ${fN(inp.mp)} kg ținută cu vacuum alunecă la accelerații mari); cursele lungi cer transmisii rigide la torsiune \u2014 ${redTxt}. Precizie: ±${fN(inp.ds)} mm; rezoluție ≤ ${f(inp.ds / 5, 2)} mm; ${jocTxt}. Regim: cicluri de ${fN(V.Tc,4)} s, continuu, două schimburi; ${fiS(inp.Lh)} h pentru transmisii; ${fN(inp.Tamb)} °C, IP54. Alimentare: ${V.alim_txt}, 50 Hz. Comandă: trei axe coordonate (X și Y simultan), controler de mișcare cu magistrală de timp real, interfață cu conveiorul (piesă în A) și cu sistemul de paletizare (poziția B variabilă). Siguranță: oprire de urgență de categoria 1, STO, menținerea axei Z la căderea de tensiune (${inp.alpha === 1 ? 'contragreutatea echilibrează toată masa moartă, dar frâna rămâne totuși obligatorie' : inp.alpha === 0 ? 'fără contragreutate, frâna preia toată sarcina la căderea de tensiune' : `contragreutatea echilibrează doar ${inp.alpha === 0.5 ? 'jumătate' : 'o parte'} din masa moartă, deci frâna rămâne obligatorie`}), limitarea cursei pe două trepte, gard cu scanner la zona conveiorului, PL d cat. 3.`;
  };
  const undeKin = (id, ax, Ssym, Sv, tSym, tv, k) => {
    t[id] = () => `unde: S = ${Ssym} = ${fN(Sv,4)} m \u2014 cursa axei ${ax} (fișa individuală); t = ${tSym} = ${fN(tv)} s \u2014 timpul mișcării axei ${ax} (fișa individuală); aadm = ${fN(inp.aadm)} m/s${E2} (fișa individuală). Verificarea: a = ${f(k.a, 2)} m/s${E2} ${k.a<=inp.aadm?'≤':'>'} ${fN(inp.aadm)} m/s${E2} ${k.a<=inp.aadm?'✓':'✗'}. Timpul din fișă este ${fN(tv,4)} s ${tv>=k.tmin?'≥':'<'} tmin = ${f(k.tmin, 4)} s ${tv>=k.tmin?'✓':'✗'}.`;
  };
  undeKin(70, 'Z', 'hZ', inp.hZ, 'tZ', inp.tZ, kZ);
  undeKin(83, 'Y', 'SY', inp.SY, 'tY', inp.tY, kY);
  undeKin(96, 'X', 'SX', inp.SX, 'tX', inp.tX, kX);
  t[97] = () => `Axa Z are rezerva cea mai mică la timp (${fN(inp.tZ)} s față de ${f(kZ.tmin, 2)} s), iar axa X cea mai mare (${fN(inp.tX)} s față de ${f(kX.tmin, 2)} s), dar cursa ei lungă face ca tot ea să dea durata deplasării.`;
  t[104] = () => `unde: aX = ${f(kX.a, 2)} m/s${E2} și aY = ${f(kY.a, 2)} m/s${E2} \u2014 accelerațiile celor două axe orizontale, care accelerează în același moment (calculate mai sus). Rezultanta rămâne și ea sub ${fN(inp.aadm)} m/s${E2} ✓ \u2014 la robotul cilindric verificarea corespunzătoare este cea a accelerației centripete, care aici nu apare (nu există rotație).`;

  // ---------- §2.1 ----------
  t[120] = () => `unde: mZ = ${fN(inp.mZ)} kg \u2014 masa saniei verticale, cu piulița și ghidajele ei (fișa individuală); mg = ${fN(inp.mg)} kg \u2014 masa prehensorului cu vacuum (fișa individuală); α = ${fN(inp.alpha)} \u2014 gradul de echilibrare: ${inp.alpha === 1 ? 'echilibrare completă' : inp.alpha === 0 ? 'fără contragreutate' : 'contragreutate parțială'} (fișa individuală); mcw = ${fN(V.mcw)} kg \u2014 masa contragreutății (calculată mai sus); mp = ${fN(inp.mp)} kg \u2014 masa piesei (fișa individuală).`;
  t[127] = () => `unde: mY = ${fN(inp.mY)} kg \u2014 masa căruciorului Y, cu motorul și șurubul axei Z (fișa individuală); mΣZ = ${fN(V.mSZ_gol)} kg în gol, ${fN(V.mSZ_piesa)} kg cu piesă \u2014 masa în mișcare a axei Z, contragreutatea inclusă (calculată mai sus).`;
  t[134] = () => `unde: mX = ${fN(inp.mX)} kg \u2014 masa căruciorului X împreună cu grinda Y (fișa individuală); mΣY = ${fN(V.mSY_gol)} kg în gol, ${fN(V.mSY_piesa)} kg cu piesă \u2014 masa în mișcare a axei Y (calculată mai sus).`;
  t[135] = () => `Contragreutatea reprezintă ${f(V.pct_cw_X, 0)} % din masa axei X (${fN(V.mcw)} din ${fN(V.mSX_piesa)} kg) și ${f(V.pct_cw_Y, 0)} % din masa axei Y (${fN(V.mcw)} din ${fN(V.mSY_piesa)} kg) \u2014 o „taxă” pe care o plătesc axele orizontale pentru ușurarea axei verticale; alternativa constructivă fără masă suplimentară este echilibrarea pneumatică (cilindru cu presiune constantă), pe care o discutăm în concluzii.`;

  // ---------- §2.2 ----------
  t[143] = () => `unde: mmort = ${fN(V.mmort)} kg \u2014 masa moartă a axei Z (§2.1); mp = ${fN(inp.mp)} kg \u2014 masa piesei (fișa individuală); mcw = ${fN(V.mcw)} kg \u2014 masa contragreutății (§2.1); g = 9,81 m/s${E2} \u2014 accelerația gravitațională (constantă fizică). Frecarea axei verticale este rezistența constantă dată direct în fișă, Ff = F0Z = ${fN(inp.F0Z)} N, pentru că sarcina normală pe ghidajele verticale nu este greutatea, ci reacțiunile din momentul de răsturnare. Pentru comparație, fără contragreutate (mcw = 0) greutatea neechilibrată cu piesă ar fi:`;
  t[146] = () => `Contragreutatea a redus deci greutatea neechilibrată cu ${fiS(V.mcw * 9.81)} N (de la ${fiS(V.FG_fara_cw)} la ${fiS(V.FG_piesa)} N cu piesă), adică exact cu greutatea ei, mcw g.`;
  const fMin = Math.floor(inp.mu * V.mSY_gol * 9.81);
  const fMax = Math.round(inp.mu * V.mSX_piesa * 9.81);
  t[159] = () => `unde: μ = ${fN(inp.mu,5)} \u2014 coeficientul de frecare al ghidajelor liniare cu role, cu etanșări (fișa individuală; tabelul A.12); mΣY = ${fN(V.mSY_gol)} kg în gol, ${fN(V.mSY_piesa)} kg cu piesă \u2014 masa în mișcare a axei Y (§2.1); mΣX = ${fN(V.mSX_gol)} kg în gol, ${fN(V.mSX_piesa)} kg cu piesă \u2014 masa în mișcare a axei X (§2.1); g = 9,81 m/s${E2} (constantă fizică); F0Y = ${fN(inp.F0Y)} N și F0X = ${fN(inp.F0X)} N \u2014 rezistențele constante ale etanșărilor și ale lanțurilor portcablu (fișa individuală); pe X rezistența constantă este ${inp.F0X === 2 * inp.F0Y ? 'dublă' : `de ${f(inp.F0X / inp.F0Y, 1)} ori mai mare`} față de Y, pentru că lanțul portcablu al axei lungi este mai greu și poartă și cablurile axelor Y și Z. Frecarea ghidajelor este de numai ${fMin}\u2013${fMax} N, sub o cincime din forța de frecare totală; la o axă orizontală de portal forța o dă accelerația, nu frecarea. Forțele tehnologice sunt nule: robotul doar manipulează.`;

  // ---------- §2.3 ----------
  t[176] = () => `unde: mΣZ, mΣY, mΣX \u2014 masele în mișcare ale axelor (§2.1); a = ${f(kZ.a, 3)} m/s${E2} pe axa Z, ${f(kY.a, 3)} m/s${E2} pe axa Y, ${f(kX.a, 3)} m/s${E2} pe axa X \u2014 accelerația profilului (§1.4). Pe axa Z contragreutatea intră în masa accelerată, deci forța dinamică în gol (${f(V.FdinZ_gol, 1)} N) este cu ${f(100 * (V.FdinZ_gol / (V.mmort * kZ.a) - 1), 0)} % mai mare decât ar fi fără ea (${fN(V.mmort)} · ${f(kZ.a, 3)} = ${f(V.mmort * kZ.a, 1)} N).`;
  t[186] = () => `unde: s = +1 la ridicare, ${MIN}1 la coborâre \u2014 semnul greutății față de sensul mișcării (relația (2.5) din Îndrumar); FG = ${f(V.FG_piesa, 1)} N cu piesă, ${f(V.FG_gol, 1)} N în gol \u2014 greutatea neechilibrată (§2.2); Ff = ${fN(inp.F0Z)} N \u2014 rezistența constantă a axei Z, care se opune în orice sens (§2.2); Fdin = ${f(V.FdinZ_piesa, 1)} N cu piesă, ${f(V.FdinZ_gol, 1)} N în gol \u2014 forța dinamică, cu plus la accelerare și cu minus la frânare (calculată mai sus). Celelalte nouă faze ale axei Z se calculează identic; rezultatele sunt în tabelul 2.1. Forțele negative înseamnă regim de frânare (generator).`;
  t[187] = () => `Tabelul 2.1. Forțele pe fazele ciclului, axa Z (porțiuni de ${fN(V.ti_Z, 3)} s). Fmax = ${f(V.Fmax_Z, 1)} N`;
  const Fcob = V.F_Z.cob_gol_acc;
  t[190] = () => inp.alpha === 1
    ? `Prima linie merită o privire: la coborârea în gol, în accelerare, forța este ${fp(Fcob, 1)} N \u2014 pozitivă, deci motorul lucrează în regim de tracțiune, nu de frânare \u2014, pentru că la echilibrare completă (α = 1) greutatea neechilibrată în gol este nulă (${fiS(V.FG_gol)} N) și rămân doar frecarea (${fN(inp.F0Z)} N) și forța de inerție, ambele împotriva mișcării. Acesta este efectul contragreutății complete: forța statică dispare, dar masa accelerată crește \u2014 ${fN(V.mmort + V.mcw)} kg în gol, față de ${fN(V.mmort)} kg fără contragreutate.`
    : inp.alpha === 0
      ? `Prima linie merită o privire: la coborârea în gol, în accelerare, forța este ${fp(Fcob, 1)} N \u2014 negativă, deci motorul lucrează în regim de frânare \u2014, pentru că fără contragreutate greutatea neechilibrată (${fiS(V.FG_gol)} N) domină; frâna (${fN(inp.F0Z)} N) și forța de inerție se opun, dar nu compensează. Acesta este cazul fără echilibrare: forța statică este mare, dar masa accelerată rămâne minimă (${fN(V.mmort)} kg în gol).`
      : `Prima linie merită o privire: la coborârea în gol, în accelerare, forța este ${Math.abs(Fcob) <= 5 ? 'aproape nulă' : 'mică'} (${fp(Fcob, 1)} N), pentru că greutatea neechilibrată (${fiS(V.FG_gol)} N) este aproape compensată de suma dintre frecare și forța de inerție; este o coincidență numerică a acestei variante, nu o regulă. Este totuși efectul tipic al contragreutății la cicluri rapide: scade forța statică, dar masa accelerată crește.`;
  t[197] = () => `unde: s = 0 \u2014 axe orizontale, greutatea nu lucrează în sensul mișcării; Ff = ${f(V.FfY_piesa, 1)} N pe Y, ${f(V.FfX_piesa, 1)} N pe X \u2014 frecarea cu piesă (§2.2); Fdin = ${f(V.FdinY_piesa, 1)} N pe Y, ${f(V.FdinX_piesa, 1)} N pe X \u2014 forța dinamică cu piesă (calculată mai sus). Celelalte cinci faze ale fiecărei axe, cu Ff = ${f(V.FfY_gol, 1)} N și Fdin = ${f(V.FdinY_gol, 1)} N (Y), respectiv ${f(V.FfX_gol, 1)} N și ${f(V.FdinX_gol, 1)} N (X) în gol, sunt în tabelul 2.2. Pe axa X forța de accelerare este de ${f(V.FdinX_piesa / V.FfX_piesa, 1)} ori frecarea; pe Y, de ${f(V.FdinY_piesa / V.FfY_piesa, 1)} ori \u2014 axele orizontale ale portalului sunt „axe de accelerare”, nu de frecare.`;
  t[198] = () => `Tabelul 2.2. Forțele pe fazele ciclului, axele Y (porțiuni de ${f(Y.ti, 3)} s) și X (porțiuni de ${f(X.ti, 3)} s)`;

  // ---------- §2.4.1 ----------
  t[211] = () => `unde: vmax = ${f(vmax5, 5)} m/s \u2014 viteza maximă a axei Z (§1.4; valoarea nerotunjită, 3 · ${fN(inp.hZ)}/${fN(2 * inp.tZ)}, pentru că turația se folosește mai departe cu patru cifre); P = 0,010 m, respectiv 0,016 m \u2014 pasul șurubului, în metri (tabelul A.6). Pasul de 10 mm cere ${fi(60 * vmax5 / 0.010)} rot/min, peste limita de 2850 ✗; pasul de 16 mm dă ${fi(V.ns)} rot/min ✓. Alegem deci pasul de 16 mm, cel mai mic care ține motorul sub turația nominală (Îndrumar, pasul 2.5). Raza de raportare, cu (2.7):`;
  t[219] = () => `unde: S = hZ = ${fN(inp.hZ)} m \u2014 cursa axei Z (fișa individuală); 0,15 m și 0,10 m \u2014 adaosurile pentru piuliță, cursele de siguranță și lagăre (Îndrumar, pasul 2.5). Rezemarea: încastrat\u2013rezemat (lagăr fix la motor, sus, lagăr liber la capătul de jos). Șurubul ${V.surub.tip} (tabelul A.6): d0 = 16 mm, dr = 12,5 mm, Ca = 6400 N, C0a = 10 800 N, J′ = 0,5·10${M4} kg·m${E2}/m, η = 0,93; pentru pasul de 16 mm catalogul oferă un singur diametru.`;
  t[223] = () => `unde: d0 = 16 mm \u2014 diametrul nominal (tabelul A.6); ns = ${fi(V.ns)} rot/min \u2014 turația șurubului (calculată mai sus); limita este 70 000 ✓. Turația critică, cu (2.8):`;
  t[226] = () => `unde: fn = 18,9 \u2014 coeficientul de rezemare pentru încastrat\u2013rezemat (tabelul A.7); dr = 12,5 mm \u2014 diametrul la fundul filetului (tabelul A.6); Lc = ${fi(V.Lc_mm)} mm \u2014 distanța dintre lagăre, în milimetri (calculată mai sus). Turația admisă:`;
  t[229] = () => `unde: 0,8 \u2014 coeficientul de siguranță față de rezonanța de încovoiere (Îndrumar, pasul 2.5); ncr = ${fi(V.ncr)} rot/min (calculată mai sus); condiția ns = ${fi(V.ns)} ≤ ${fi(V.ncr_adm)} rot/min ✓. Flambajul:`;
  t[234] = () => `unde: fk = 20,4 \u2014 coeficientul de flambaj pentru încastrat\u2013rezemat (tabelul A.7); dr = 12,5 mm și Lc = ${fi(V.Lc_mm)} mm \u2014 ca mai sus; 0,5 \u2014 coeficientul de siguranță la flambaj (Îndrumar, pasul 2.5); condiția Fmax = ${f(V.Fmax_Z, 1)} N (tabelul 2.1) ≤ ${fi(V.Fk_adm)} N ✓ (șurubul vertical cu motorul sus lucrează de fapt întins, dar verificarea se face oricum; marja este de ${fi(V.Fk_adm / V.Fmax_Z)} ori). Sarcina statică admisă:`;
  t[237] = () => `unde: C0a = 10 800 N \u2014 capacitatea de încărcare statică (tabelul A.6); 2 \u2014 coeficientul de siguranță static (Îndrumar, pasul 2.5); condiția Fmax = ${f(V.Fmax_Z, 1)} N ≤ 5400 N ✓.`;
  t[241] = () => `unde: ni = ${fi(V.ns / 2)} rot/min pe porțiunile de accelerare și de frânare (jumătate din ns = ${fi(V.ns)} rot/min, viteza medie a rampei) și ${fi(V.ns)} rot/min la mers uniform; ti = ${fN(V.ti_Z, 3)} s \u2014 durata fiecărei porțiuni, tZ/3 (§1.4); factorul 4 \u2014 cele patru mișcări ale axei Z pe ciclu (§1.2); Tc = ${fN(V.Tc,4)} s \u2014 timpul ciclului, cu cele ${f(V.Tc - 4 * inp.tZ, 1)} s de staționare (§1.2). Sarcina medie cubică, cu forțele din tabelul 2.1 (în ordinea rândurilor) și turațiile de mai sus:`;
  t[251] = () => `unde: Ca = 6400 N \u2014 capacitatea de încărcare dinamică (tabelul A.6); Fm = ${f(V.Fm_Z, 1)} N \u2014 sarcina medie cubică (calculată mai sus); nm = ${f(V.nm_Z, 1)} rot/min \u2014 turația medie pe ciclu (calculată mai sus). Condiția: L10h = ${fiN(V.L10h_Z)} h ≥ Lh = ${fiS(inp.Lh)} h (fișa individuală) ✓ (marjă de ${fi(V.L10h_Z / inp.Lh)} ori). Toate cele cinci verificări trec cu rezervă mare: la o axă scurtă și ușurată de contragreutate, șurubul de 16 mm este ales de pas (turație), nu de rezistență.`;
  t[255] = () => `unde: J′ = 0,5·10${M4} kg·m${E2}/m \u2014 momentul de inerție pe metru de lungime al șurubului de 16 mm (tabelul A.6); L = ${f(V.L_surub, 2)} m \u2014 lungimea șurubului (calculată mai sus). Cupla elastică cu burduf: Jc = 0,2·10${M4} kg·m${E2} (Îndrumar, §2.6.1, pentru capete de arbore până la 20 mm). Masa în translație redusă la arborele șurubului, cu piesă și în gol:`;
  t[260] = () => `unde: mΣZ = ${fN(V.mSZ_piesa)} kg cu piesă, ${fN(V.mSZ_gol)} kg în gol \u2014 masa în mișcare a axei Z, contragreutatea inclusă (§2.1); rred = 2,546·10${M3} m \u2014 raza de raportare a șurubului (calculată mai sus).`;

  // ---------- §2.4.2 / §2.4.3 ----------
  t[277] = () => V.axY.tip === 'SB'
    ? `unde: P = ${f(Y.P / 1000, 3)} m \u2014 pasul \u0219urubului ales (tabelul A.6); S = SY = ${fN(inp.SY)} m \u2014 cursa axei Y (fi\u0219a individual\u0103).`
    : `unde: vmax = ${f(Y.vmax4, 4)} m/s \u2014 viteza maximă a axei Y (§1.4; cu patru zecimale, ca la celelalte axe); dp = ${f(Y.dp_m, 5)} m \u2014 diametrul primitiv, în metri (calculat mai sus); i = ${Y.i}, respectiv ${Y.i_next} \u2014 rapoartele reductoarelor planetare cu două trepte (tabelul A.4). Raportul ${Y.i_next} ar depăși limita de ${fi(V.n_lim)} rot/min ✗; raportul ${Y.i} dă ${fi(Y.nmot)} rot/min ✓ și este cel mai mare care încape. Celelalte trei roți se calculează identic; rezultatele sunt în tabelul 2.3.${Y.i > 12 ? ` În tabelul 2.3 coloana i arată pentru celelalte roți cel mai mare dintre rapoartele din catalog (3, 4, 5, 7, 10, 12, 16, 20, 25, 40, 50, 100) care încadrează motorul sub ${fi(V.n_lim)} rot/min \u2014 rapoarte de comparație; doar rândul roții adoptate (z = ${Y.z_ales}) poartă raportul adoptat mai sus.` : ''}`;
  t[281] = () => V.axY.tip === 'SB'
    ? `Distan\u021Ba dintre lag\u0103re \u2014 cursa plus lag\u0103rul liber, cu adaosurile ca la axa Z (§2.4.1):`
    : `Se adoptă z = ${Y.z_ales} (dp = ${f(Y.dp, 1)} mm) și reductorul planetar RP-060 cu i = ${Y.i} (tabelul A.4): ${Y.i_1t ? 'o treaptă, ηred = 0,97, Jred = J1 = 0,1·10⁻⁴ kg·m², joc 8 arcmin standard (3 arcmin varianta -R)' : 'două trepte, ηred = 0,94, Jred = J2 = 0,08·10⁻⁴ kg·m², joc 10 arcmin standard (5 arcmin varianta -R)'}, MN = 18 N·m, Mmax = 30 N·m, nin,max = 6000 rot/min. Mărimea reductorului se verifică la cuplul de vârf la ieșire (Îndrumar, §2.6.2) \u2014 forța de vârf a axei, transmisă prin raza roții, cu pierderile curelei:`;
  t[287] = () => V.axY.tip === 'SB'
    ? `unde: d\u2080 = ${Y.surub.d0} mm \u2014 diametrul nominal (tabelul A.6); ns = ${fi(Y.ns)} rot/min \u2014 tura\u021Bia \u0219urubului (calculat\u0103 mai sus); limita este ${fiS(CAT.constant.limita_d0n)} mm·rot/min ✓${Y.d0n >= 0.8 * CAT.constant.limita_d0n ? ` \u2014 dar la limit\u0103: semn c\u0103 axa Y este la marginea domeniului \u0219urubului cu bile (la 1,2 m/s ar trebui curea)` : ` \u2014 rezerva de ${f(100 * (1 - Y.d0n / CAT.constant.limita_d0n), 0)} %`}. Tura\u021Bia critic\u0103, cu (2.8), pentru \u0219urubul ales:`
    : `unde: Fmax = ${f(V.Fmax_Y, 1)} N \u2014 forța de vârf a axei Y (tabelul 2.2); dp = ${f(Y.dp_m, 5)} m \u2014 diametrul primitiv al roții (calculat mai sus); ηc = 0,96 \u2014 randamentul curelei dințate (tabelul A.8); 1,2 \u2014 rezerva proprie transmisiilor cu curea (Îndrumar, §2.6.2). Condiția: ${f(Y.Mout_peak_12, 1)} N·m ≤ Mmax = 30 N·m ✓. Cuplul echivalent la ieșire se obține cu (2.17) din cuplurile la ieșire ale celor șase faze, calculate ca Mout de mai sus (cu (2.13): împărțire la ηc când motorul antrenează, F > 0; înmulțire cu ηc când sarcina antrenează, F < 0), adică ${Y.Mout_faze.map(m => fp(m, 2)).join('; ')} N·m pentru forțele din tabelul 2.2, în ordinea rândurilor axei Y:`;
  t[290] = () => V.axY.tip === 'SB'
    ? `unde: fn = 18,9 \u2014 coeficientul de rezemare pentru \u00EEncastrat\u2013rezemat (tabelul A.7); dr = ${f(Y.surub.dr, 1)} mm (${Y.surub.tip}) \u2014 diametrul la fundul filetului (tabelul A.6); Lc = ${fi(Y.Lc_mm)} mm \u2014 distan\u021Ba dintre lag\u0103re, \u00EEn milimetri (calculat\u0103 mai sus).`
    : `unde: Mout,i \u2014 cuplul la ieșirea reductorului în fiecare porțiune (calculat mai sus); ti = ${f(Y.ti, 4)} s \u2014 durata porțiunii, tY/3 (§1.4); Tc = ${fN(V.Tc,4)} s (§1.2). Condiția: Mout,ech = ${f(Y.Mout_ech, 1)} N·m ≤ MN = 18 N·m ✓. Raza de raportare este rred = ${f(Y.rred * 1000, 3)}·10${M3} m (calculată mai sus, cu (2.11)).`;
  const pctJoc = V.axY.tip === 'SB' ? 0 : 100 * Y.ds_joc_std / inp.ds;
  t[297] = () => V.axY.tip === 'SB'
    ? `unde: fn = 18,9 \u2014 coeficientul de rezemare pentru încastrat\u2013rezemat (tabelul A.7); dr = ${f(Y.surub.dr, 1)} mm (${Y.surub.tip}), respectiv ${f(Y.prov.sc.dr, 1)} mm (${Y.prov.sc.tip}) \u2014 diametrul la fundul filetului (tabelul A.6); Lc = ${fi(Y.Lc_mm)} mm \u2014 distanța dintre lagăre, în milimetri (calculată mai sus).`
    : `unde: joc = ${Y.rp_joc_std}, respectiv ${Y.rp_joc_R} arcmin \u2014 jocul unghiular al reductorului RP-060 ${Y.i_1t ? 'cu o treaptă' : 'cu două trepte'}, varianta standard și varianta -R (tabelul A.4); 60 și π/180 \u2014 conversia minutelor de arc în grade și a gradelor în radiani; dp/2 = ${f(Y.dp / 2, 2)} mm \u2014 raza primitivă a roții de curea, în milimetri (calculată mai sus). Repetabilitatea cerută este Δs = ±${fN(inp.ds)} mm: varianta standard dă ${f(Y.ds_joc_std, 3)} mm \u2014 sub limită, dar consumă ${f(pctJoc, 0)} % din ea${pctJoc > 45 ? ', fără rezervă pentru elasticitatea curelei' : ''}; varianta cu joc redus dă ${f(Y.ds_joc_R, 3)} mm, jumătate. Se adoptă RP-060-R, cu compensarea jocului în servoconvertor și apropierea unidirecțională a punctului B (paletizarea o permite: cutiile se așază mereu din același sens).`;
  t[301] = () => V.axY.tip === 'SB'
    ? `unde: 0,8 \u2014 coeficientul de siguranță față de rezonanța de încovoiere (Îndrumar, pasul 2.5); condiția ns = ${fi(Y.ns)} ≤ ${fi(Y.ncr_adm)} rot/min ✓ \u2014 rezerva față de rezonanță este de ${f(100 * (Y.ncr_adm / Y.ns - 1), 0)} %. Șurubul de 20 mm cade aici: turația lui admisă este ${Y.prov_ok ? `departe sub turația pe care ar cere-o la viteza axei (ns = ${fi(Y.prov.ns)} rot/min)` : `sub ns = ${fi(Y.prov.ns)} (formula următoare)`} ✗ \u2014 lungimea de ${fN(Y.Lc)} m între lagăre, nu forța, este cea care impune diametrul de ${Y.surub.d0} mm. Flambajul, cu (2.9) \u2014 la axa orizontală șurubul lucrează întins, dar verificarea se face oricum:`
    : `unde: Fmax = ${f(V.Fmax_Y, 1)} N \u2014 forța de vârf a axei Y (tabelul 2.2); 1,3 \u2014 coeficientul de siguranță al curelei (Îndrumar, §2.6.2). Ar ajunge deci AT10-25 (Fadm = 900 N, tabelul A.8). Decide însă rigiditatea. Cele două ramuri lucrează în paralel, c = csp/L1 + csp/L2, iar frecvența proprie a căruciorului este fe = (1/2π)√(c/m) (Îndrumar, §2.6.2). Cu căruciorul la capătul cursei (L1 = 0,15 m, L2 = ${f(inp.SY + 0.15, 2)} m), cureaua de ${fi(V.bw * 1000)} mm:`;
  t[319] = () => V.axY.tip === 'SB'
    ? `unde: ni = ${fi(Y.ns / 2)} rot/min pe porțiunile de accelerare și frânare (jumătate din ns = ${fi(Y.ns)}), ${fi(Y.ns)} rot/min la mers uniform; ti = ${f(Y.ti, 3)} s \u2014 durata porțiunii, tY/3 (§1.4); factorul 2 \u2014 cele două mișcări ale axei Y pe ciclu (§1.2); Tc = ${fN(V.Tc,4)} s (§1.2); |Fi| \u2014 forțele din tabelul 2.2, în valoare absolută.`
    : `unde: csp = 0,62·10${'⁶'} N (AT10-25), respectiv ${f(Y.belt[V.belt_Y].csp, 2)}·10${'⁶'} N (${V.belt_Y}) \u2014 rigiditatea specifică a unei ramuri (tabelul A.8); L1 și L2 \u2014 lungimile celor două ramuri: capătul liber al curelei plus cursa, S + 0,3 m = ${fN(inp.SY + 0.3)} m în total (Îndrumar, §2.6.2); m = mΣY = ${fN(V.mSY_piesa)} kg \u2014 masa în mișcare cu piesă (§2.1).`;
  const fe25Y = Y.belt ? Y.belt['AT10-25'].fe_mid : 0, feChY = Y.belt ? Y.belt[V.belt_Y].fe_mid : 0;
  t[320] = () => {
    if (V.axY.tip === 'SB') return `Durabilitatea în rotații, cu (2.10):`;
    const accY = ['AT10-25','AT10-32','AT10-50','AT10-75'].filter(b => {
      const fe = Y.belt[b].fe_mid;
      return fe > 15 && fe < 30;
    });
    const listY = accY.map(b => `${b} dă ${f(Y.belt[b].fe_mid, 1)} Hz`).join(', ');
    const sel = V.belt_Y;
    const autoSel = accY.length ? accY.reduce((a, b) => Y.belt[a].csp > Y.belt[b].csp ? a : b) : null;
    if (sel === autoSel || !autoSel) {
      return `Centurile acceptabile pe Y (15 < fe < 30 Hz): ${listY || 'niciuna'}. Cea cu csp cel mai mare este ${sel} (csp = ${f(Y.belt[sel].csp, 2)}·10⁶ N)${V.belt_Y !== V.belt_X ? `, adoptată pe Y; pe X se folosește ${V.belt_X}` : ', adoptată și pe X pentru unificarea pieselor (roți, curele, întinzători)'}. Regulatoarele axei se acordează pentru poziția cea mai elastică (§5.2).`;
    }
    return `Pe Y, centurile acceptabile (15 < fe < 30 Hz) sunt ${listY}; cea cu csp cel mai mare ar fi ${autoSel}. Se adoptă însă ${sel} (csp = ${f(Y.belt[sel].csp, 2)}·10⁶ N, fe = ${f(Y.belt[sel].fe_mid, 1)} Hz${V.belt_Y === V.belt_X ? ', unificată cu axa X — cea mai mică care trece pragul la cursa lungă' : ''}), cu măsurile pe poziția cea mai elastică (§5.2). Regulatoarele axei se acordează pentru poziția cea mai elastică (§5.2).`;
  };
t[338] = () => V.axY.tip === 'SB'
  ? `unde: mΣY = ${fN(V.mSY_piesa)} kg cu piesă, ${fN(V.mSY_gol)} kg în gol (§2.1); rred = ${f(Y.rred * 1000, 3)}·10${M3} m \u2014 raza de raportare a șurubului de ${Y.surub.d0} mm (calculată mai sus); Js + Jc = ${f((Y.Js + V.Jc) / 1e-4, 2)}·10${M4} kg·m${E2} (formula de mai sus). Inerția exterioară rotorului, cu piesă \u2014 Js + Jc + mΣY·rred²:`
  : `unde: ρ = 7850 kg/m${E3} \u2014 densitatea oțelului (valoare adoptată, proprietate de material); dp/2 = ${f(Y.dp_m / 2, 5)} m \u2014 raza primitivă a roții; b = ${f(V.bw_Y, 3)} m \u2014 lățimea curelei ${V.belt_Y} (tabelul A.8); S = ${fN(inp.SY)} m \u2014 cursa (fișa individuală); 0,3 m \u2014 capetele curelei (Îndrumar, §2.6.2); m′ = ${fN(V.mp_belt_Y)} kg/m \u2014 masa pe metru a curelei ${V.belt_Y} (tabelul A.8); mΣY = ${fN(V.mSY_piesa)} kg cu piesă, ${fN(V.mSY_gol)} kg în gol (§2.1). Toate se reduc la arborele motorului împărțind la i${E2} \u2014 elementele rotative ale transmisiei împreună cu cupla dintre motor și reductor (Jc = 0,2·10${M4} kg·m${E2}, capăt de arbore sub 20 mm, Îndrumar, §2.6.1):`;
  t[344] = () => V.axY.tip === 'SB'
    ? `unde: Js = ${f(Y.Js / 1e-4, 2)}·10${M4} kg·m${E2} \u2014 șurubul; Jc = 0,2·10${M4} \u2014 cupla; mΣY·rred${E2} = ${f(Y.mr2_piesa, 3)} kg·m${E2} cu piesă, ${f(Y.mr2_gol, 3)} în gol (calculate mai sus). La șurub i = 1: nimic nu se împarte la i${E2}. Jext = ${f(V.Jext_Y / 1e-4, 1)}·10${M4} kg·m${E2} cu piesă, respectiv ${f(V.Jext_Y_gol / 1e-4, 1)}·10${M4} în gol \u2014 intră direct în tabelul 2.5 și în verificarea raportului de inerții (§3.2).`
    : `unde: Jtr = Jroți + mcurea(dp/2)${E2} = (${f(Y.Jroti / 1e-4, 1)} + ${f(Y.Jcurea / 1e-4, 1)})·10${M4} kg·m${E2} \u2014 roțile și cureaua (calculate mai sus); m rtr${E2} = ${f(Y.mr2_piesa, 4)} kg·m${E2} \u2014 masa cu piesă redusă la arborele roții (calculată mai sus); i = ${Y.i} \u2014 raportul reductorului (adoptat mai sus). În gol, masa redusă la motor este ${f(Y.mr2_gol, 4)}/${Y.i ** 2} = ${f(Y.mr2_i2_gol / 1e-4, 2)}·10${M4} kg·m${E2}. Reductorul împarte inerția de ${f(Y.mr2_piesa, 3)} kg·m${E2} de la roată cu ${Y.i ** 2}.`;
  // ---------- §2.4.2 axa Y \u2014 șurub cu bile (v15): paragrafele care nu există în varianta cu curea ----------
  if (V.axY.tip === 'SB') {
    const yC20 = Y.candidates.find(c => c.P === 20);
    const sc20 = yC20.sc;                                  // șurubul de comparație (ȘB 20×20)
    const Lh1e = Math.floor(Math.log10(Y.L10h));
    const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', sup = n => String(n).split('').map(d => SUP[+d]).join('');
    const LcD = (Math.round(Y.Lc * 100) % 10 === 0) ? f(Y.Lc, 1) : fN(Y.Lc, 2);
    const verd = (P) => {
      const c = Y.candidates.find(q => q.P === P);
      if (!c.ns_ok) return `pasul de ${P} mm cere ${fi(c.ns)} rot/min, peste limita de ${fi(V.n_lim)} ✗`;
      if (!c.ncr_ok) return `pasul de ${P} mm intră sub limita de turație (${fi(c.ns)} rot/min), dar pică la turația critică ✗`;
      return `pasul de ${P} mm dă ${fi(c.ns)} rot/min ✓`;
    };
    const Verd16 = verd(16);
    t[261] = () => `2.4.2. Axa Y \u2014 șurub cu bile${Y.L >= 1 ? ' lung' : ''}`;
    t[262] = () => `Pasul. Axa Y este mai rapidă (${f(Y.vmax4, 3)} m/s, §1.4), deci pasul de 16 mm al axei Z nu mai ajunge. Turația șurubului pentru pașii de 16, 20 și 25 mm din catalog:`;
    t[265] = () => `unde: vmax = ${f(Y.vmax4, 4)} m/s \u2014 viteza maximă a axei Y (§1.4; cu patru zecimale, ca la axa Z); P = 0,016; 0,020; 0,025 m \u2014 pașii disponibili (tabelul A.6, rândurile ${[16, 20, 25].map(P => Y.candidates.find(q => q.P === P).sc.tip).slice(0, 2).join(', ')} \u0219i ${Y.candidates.find(q => q.P === 25).sc.tip}). ${Verd16.charAt(0).toUpperCase()}${Verd16.slice(1)}; ${verd(20)}; ${verd(25)}. Se alege ${Y.surub.tip} (tabelul A.6): d\u2080 = ${Y.surub.d0} mm, dr = ${f(Y.surub.dr, 1)} mm, Ca = ${fiS(Y.surub.Ca)} N, C0a = ${fiS(Y.surub.C0a)} N, J′ = ${f(Y.surub['Jp_1e-4'], 1)}·10${M4} kg·m${E2}/m, η = ${fN(Y.surub.eta)}.`;
    t[266] = () => ``;
    t[269] = () => ``;
    t[274] = () => `unde: P = ${f(Y.P / 1000, 3)} m \u2014 pasul \u0219urubului ales (tabelul A.6); rred = ${f(Y.rred * 1000, 3)}·10${M3} m. Lungimile, cu regula din pasul 2.5 al Îndrumarului:`;
    t[278] = () => `Tabelul 2.3. Alegerea pasului șurubului pentru axa Y`;
    t[280] = () => ``;
    t[281] = () => `To\u021Bi candida\u021Bii pe pa\u0219i sunt \u00EEn tabelul 2.3; alegerea de mai sus se confirm\u0103 la verific\u0103ri. Distan\u021Ba dintre lag\u0103re:`;
    t[284] = () => `unde: S = ${fN(inp.SY)} m \u2014 cursa axei Y (fi\u0219a individual\u0103); 0,15 m \u2014 piuli\u021Ba, cursele de siguran\u021B\u0103 \u0219i lag\u0103rele; 0,10 m \u2014 lag\u0103rul liber (\u00CEndrumar, pasul 2.5). Rezemarea: \u00EEncastrat\u2013rezemat. Verific\u0103rile, cu acelea\u0219i rela\u021Bii ca la axa Z, dar cu Lc = ${fi(Y.Lc_mm)} mm \u0219i cu for\u021Bele din tabelul 2.2. Valoarea d0n:`;
    t[291] = () => `Pentru \u0219urubul de 20 mm (tabelul A.6, rândul \u0218B 20\u00D720):`;
    t[294] = () => `Tura\u021Bia admis\u0103 a \u0219urubului ales:`;
    t[297] = () => `unde: fn = 18,9 \u2014 coeficientul de rezemare pentru \u00EEncastrat\u2013rezemat (tabelul A.7); dr = ${f(Y.surub.dr, 1)} mm (${Y.surub.tip}), respectiv ${f(sc20.dr, 1)} mm (${sc20.tip}) \u2014 diametrul la fundul filetului (tabelul A.6); Lc = ${fi(Y.Lc_mm)} mm \u2014 distan\u021Ba dintre lag\u0103re, \u00EEn milimetri (calculat\u0103 mai sus); 0,8 \u2014 coeficientul de siguran\u021B\u0103 fa\u021B\u0103 de rezonan\u021Ba de \u00EEncovoiere (\u00CEndrumar, pasul 2.5). Condi\u021Bia: ns = ${fi(Y.ns)} \u2264 ${fi(Y.ncr_adm)} rot/min ✓. \u0218urubul de 20 mm ar c\u0103dea la aceast\u0103 verificare (0,8 \u00B7 ${fi(yC20.ncr)} = ${fi(yC20.ncr_adm)} < ${fi(yC20.ns)} rot/min) \u2014 lungimea de ${fN(Y.Lc, 2)} m este cea care impune diametrul de ${Y.surub.d0} mm, nu for\u021Ba. Flambajul:`;
    t[298] = () => ``;
    t[301] = () => `unde: fk = 20,4 \u2014 coeficientul de flambaj pentru \u00EEncastrat\u2013rezemat (tabelul A.7); dr = ${f(Y.surub.dr, 1)} mm \u0219i Lc = ${fi(Y.Lc_mm)} mm \u2014 ca mai sus; 0,5 \u2014 coeficientul de siguran\u021B\u0103 la flambaj (\u00CEndrumar, pasul 2.5); condi\u021Bia Fmax = ${f(V.Fmax_Y, 1)} N (tabelul 2.2) \u2264 ${fiS(Y.Fk_adm)} N ✓. Sarcina static\u0103 admis\u0103:`;
    t[306] = () => `unde: C0a = ${fiS(Y.surub.C0a)} N \u2014 capacitatea de \u00EEnc\u0103rcare static\u0103 (tabelul A.6); 2 \u2014 coeficientul de siguran\u021B\u0103 static; condi\u021Bia Fmax = ${f(V.Fmax_Y, 1)} N \u2264 ${fiS(Y.C0a_adm)} N ✓. Durabilitatea, cu (2.10) \u0219i (2.9), pe cele dou\u0103 mi\u0219c\u0103ri ale axei Y pe ciclu:`;
    t[309] = () => `Sarcina medie cubic\u0103:`;
    t[314] = () => `Durabilitatea \u00EEn rota\u021Bii, cu (2.10):`;
    t[319] = () => `unde: ni = ${fi(Y.ns / 2)} rot/min pe rampe (jum\u0103tate din ns = ${fi(Y.ns)} rot/min), ${fi(Y.ns)} rot/min la mers uniform; ti = ${f(Y.ti, 4)} s \u2014 durata por\u021Biunii, tY/3 (§1.4); factorul 2 \u2014 cele dou\u0103 mi\u0219c\u0103ri ale axei Y pe ciclu (§1.2); Tc = ${fN(V.Tc,4)} s (§1.2); |Fi| \u2014 for\u021Bele din tabelul 2.2, axa Y, \u00EEn valoare absolut\u0103; Ca = ${fiS(Y.surub.Ca)} N \u2014 capacitatea de \u00EEnc\u0103rcare dinamic\u0103 (tabelul A.6). Condi\u021Bia: L10h = ${f(Y.L10h / 10 ** Lh1e, 1)}·10${sup(Lh1e)} h \u226B Lh = ${fiS(inp.Lh)} h (fi\u0219a individual\u0103) ✓. \u0218urubul axei Y este ales de tura\u021Bie (pasul) \u0219i de tura\u021Bia critic\u0103 (diametrul), nu de sarcin\u0103.`;
    t[320] = () => `Iner\u021Biile care se reduc la arborele motorului (§2.5):`;
    t[321] = () => `\u0218urubul, ca cilindru plin de o\u021Bel:`;
    t[324] = () => `unde: J′ = ${f(Y.surub['Jp_1e-4'], 1)}·10${M4} kg·m${E2}/m \u2014 momentul de iner\u021Bie pe metru al \u0219urubului de ${Y.surub.d0} mm (tabelul A.6); L = ${f(Y.L, 2)} m \u2014 lungimea \u0219urubului (calculat\u0103 mai sus). \u0218urubul lung \u0219i gros are iner\u021Bie c\u00E2t rotorul ${V.motY.tip} (${f(V.motY['Jr_1e-4'], 2)}·10${M4} kg·m${E2}, tabelul A.2). Cupla elastic\u0103 cu burduf (Îndrumar, §2.6.1 \u2014 ${Y.Jc >= 0.6e-4 ? 'cupla mai mare, pentru cap\u0103tul de arbore de 25 mm' : 'cap\u0103t de arbore sub 20 mm'}):`;
    t[327] = () => `Masa \u00EEn transla\u021Bie redus\u0103 la arborele \u0219urubului, cu pies\u0103:`;
    t[330] = () => `\u00EEn gol:`;
    t[333] = () => `Fa\u021B\u0103 de pasul de 16 mm al axei Z, raza de raportare cre\u0219te de:`;
    t[338] = () => `ori, deci iner\u021Bia reflectat\u0103 la aceea\u0219i mas\u0103 cre\u0219te de ${f((Y.P / 16) ** 2, 2)} ori \u2014 de aici ${V.motY.tip} pe aceast\u0103 ax\u0103 (§3.2). Iner\u021Bia exterioar\u0103 rotorului, cu pies\u0103 \u2014 Js + Jc + mΣY·rred${E2}:`;
    t[341] = () => `\u00EEn gol:`;
    t[344] = () => `unde: Js = ${f(Y.Js / 1e-4, 2)}·10${M4} kg·m${E2} \u2014 \u0219urubul; Jc = ${f(Y.Jc / 1e-4, 1)}·10${M4} kg·m${E2} \u2014 cupla; mΣY·rred${E2} = ${f(Y.mr2_piesa / 1e-4, 2)}·10${M4} kg·m${E2} cu pies\u0103, ${f(Y.mr2_gol / 1e-4, 2)}·10${M4} \u00EEn gol (calculate mai sus). La \u0219urub i = 1: nimic nu se \u00EEmparte la i${E2}. Jext = ${f(V.Jext_Y / 1e-4, 1)}·10${M4} kg·m${E2} cu pies\u0103, respectiv ${f(V.Jext_Y_gol / 1e-4, 1)}·10${M4} \u00EEn gol \u2014 intr\u0103 direct \u00EEn tabelul 2.5 \u0219i \u00EEn verificarea raportului de iner\u021Bii (§3.2).`;
  }

  t[358] = () => V.axX.tip === 'CR'
    ? `unde: vmax = ${f(X.vmax4, 4)} m/s \u2014 viteza maximă a axei X (§1.4; cu patru zecimale, ca la celelalte axe); dp = ${f(X.dp_m, 3)} m \u2014 diametrul primitiv al pinionului ${X.pinion} (tabelul A.7); i = ${X.i}, respectiv ${X.i_next} \u2014 rapoartele reductoarelor planetare (tabelul A.4; ${X.i} este cu o treaptă). Raportul ${X.i_next} ar depăși limita de ${fi(V.n_lim)} rot/min ✗; raportul ${X.i} dă ${fi(X.nmot)} rot/min ✓ și este cel mai mare care încape. Celelalte pinioane se calculează identic; rezultatele sunt în tabelul 2.4, unde z \u2014 numărul de dinți, iar pinioanele cu același z se deosebesc prin modul, deci prin dp = m·z. Pinionul m4 z20 (dp = 80 mm) ar da ${fi(X.candidates.find(c => c.tip === 'm4 z20').nmot)} rot/min \u2014 mai puțin \u2014, dar este analizat la §3.3.`
    : `unde: vmax = ${f(X.vmax4, 4)} m/s \u2014 viteza maximă a axei X (§1.4; cu patru zecimale, ca la celelalte axe); dp = ${f(X.dp_m, 5)} m \u2014 diametrul primitiv, în metri (calculat mai sus); i = ${X.i} \u2014 raportul adoptat (tabelul A.4; ${X.i_1t ? 'o treaptă, ηred = 0,97' : 'două trepte, ηred = 0,94'}). Următorul raport din catalog, i = ${X.i_next}, ar da ${fi(X.nr_full * X.i_next)} rot/min \u2014 peste limita de ${fi(V.n_lim)} rot/min ✗; raportul i = ${X.i} dă ${fi(X.nmot)} rot/min ✓ și este cel mai mare care încape. Celelalte trei roți se calculează identic; rezultatele sunt în tabelul 2.4.`;
  t[368] = () => V.axX.tip === 'CR'
    ? `unde: Fmax = ${f(V.Fmax_X, 1)} N \u2014 forța de vârf a axei X (tabelul 2.2); dp = ${f(X.dp_m, 3)} m \u2014 diametrul primitiv al pinionului; ηc = 0,95 \u2014 randamentul cremalieră\u2013pinion (Îndrumar, §2.6.3); 1,2 \u2014 rezerva. Condiția: ${f(X.Mout_peak_12, 1)} N·m ≤ Mmax = 30 N·m ✓. Cuplul echivalent la ieșire, cu (2.17), din cuplurile celor șase faze \u2014 calculate ca Mout (cu (2.13): împărțire la ηc când motorul antrenează, F > 0; înmulțire cu ηc când sarcina antrenează, F < 0), adică ${X.Mout_faze.map(m => fp(m, 2)).join('; ')} N·m pentru forțele din tabelul 2.2, în ordinea rândurilor:`
    : `unde: Fmax = ${f(V.Fmax_X, 1)} N \u2014 forța de vârf a axei X (tabelul 2.2); dp = ${f(X.dp_m, 5)} m \u2014 diametrul primitiv al roții (calculat mai sus); ηc = 0,96 \u2014 randamentul curelei dințate (tabelul A.8); 1,2 \u2014 rezerva proprie transmisiilor cu curea (Îndrumar, §2.6.2). Condiția: ${f(X.Mout_peak_12, 1)} N·m ≤ Mmax = 30 N·m ✓. Cuplul echivalent la ieșire se obține cu (2.17) din cuplurile la ieșire ale celor șase faze, calculate ca Mout de mai sus (cu (2.13): împărțire la ηc când motorul antrenează, F > 0; înmulțire cu ηc când sarcina antrenează, F < 0), adică ${X.Mout_faze.map(m => fp(m, 2)).join('; ')} N·m pentru forțele din tabelul 2.2, în ordinea rândurilor axei X:`;
  t[371] = () => V.axX.tip === 'CR'
    ? `unde: Mout,i \u2014 cuplul la ieșire în fiecare porțiune (calculat mai sus); ti = ${f(X.ti, 3)} s = tX/3 (§1.4); Tc = ${fN(V.Tc,4)} s (§1.2). Condiția: Mout,ech = ${f(X.Mout_ech, 1)} N·m ≤ MN = 18 N·m ✓. Raza de raportare este rred = ${f(X.rred * 1000, 2)}\u00B710${M3} m (calculată mai sus, cu (2.11)).`
    : `unde: Mout,i \u2014 cuplul la ieșirea reductorului în fiecare porțiune (calculat mai sus); ti = ${f(X.ti, 4)} s \u2014 durata porțiunii, tX/3 (§1.4); Tc = ${fN(V.Tc,4)} s (§1.2). Condiția: Mout,ech = ${f(X.Mout_ech, 1)} N·m ≤ MN = 18 N·m ✓. Raza de raportare este rred = ${f(X.rred * 1000, 3)}·10${M3} m (calculată mai sus, cu (2.11)). Jocul reductorului, văzut la cărucior prin raza roții (2.12 cu dp/2): ${X.rp_joc_std} arcmin → ${f(X.ds_joc_std, 3)} mm, respectiv ${X.rp_joc_R} (-R) → ${f(X.ds_joc_R, 3)} mm — ambele sub ±${fN(inp.ds)} mm; se adoptă varianta -R, cu compensarea jocului în servoconvertor.`;
  t[375] = () => V.axX.tip === 'CR'
    ? `unde: Fmax = ${f(V.Fmax_X, 1)} N (tabelul 2.2); 1,3 \u2014 coeficientul de siguranță (șocuri de angrenare, Îndrumar, §2.6.3). Condiția: ${fi(X.F_13)} N ≤ ${fiS(X.Ft_adm)} N ✓ \u2014 rezerva de aproape ${fi(X.Ft_adm / X.F_13)} ori; la cremalieră forța nu este criteriul, ci jocul și zgomotul. Jocul reductorului se vede la cărucior ca eroare liniară:`
    : `unde: Fmax = ${f(V.Fmax_X, 1)} N \u2014 forța de vârf a axei X (tabelul 2.2); 1,3 \u2014 coeficientul de siguranță al curelei (Îndrumar, §2.6.2). Ar ajunge deci AT10-25 (Fadm = 900 N, tabelul A.8). Decide însă rigiditatea. Cele două ramuri lucrează în paralel, c = csp/L1 + csp/L2, iar frecvența proprie a căruciorului este fe = (1/2π)√(c/m) (Îndrumar, §2.6.2). Cu căruciorul la capătul cursei (L1 = 0,15 m, L2 = ${f(inp.SX + 0.15, 2)} m), cureaua de ${fi(V.bw * 1000)} mm:`;
  t[393] = () => V.axX.tip === 'CR'
    ? `unde: ρ = 7850 kg/m${E3} \u2014 densitatea oțelului; dp/2 = ${f(X.dp_mm / 2, 1)} mm \u2014 raza primitivă; b = ${f(X.b_pinion, 3)} m \u2014 lățimea pinionului. Față de transmisia cu curea, lanțul pierde roțile și cureaua: rămâne un singur element rotativ, pinionul, cu Jpinion = ${f(X.Jpinion * 1000, 2)}·10⁻³ kg·m${E2}.`
    : `unde: csp = 0,62·10${'⁶'} N (AT10-25), respectiv ${f(X.belt[V.belt_X].csp, 2)}·10${'⁶'} N (${V.belt_X}) \u2014 rigiditatea specifică a unei ramuri (tabelul A.8); L1 și L2 \u2014 lungimile celor două ramuri: capătul liber al curelei plus cursa, S + 0,3 m = ${fN(inp.SX + 0.3)} m în total (Îndrumar, §2.6.2); m = mΣX = ${fN(V.mSX_piesa)} kg \u2014 masa în mișcare cu piesă (§2.1).`;
  const fe25X = X.belt ? X.belt['AT10-25'].fe_mid : 0, fe32X = X.belt ? X.belt['AT10-32'].fe_mid : 0;
  const fe50X = X.L_mij ? Math.sqrt(2 * 1.25e6 / X.L_mij / V.mSX_piesa) / (2 * Math.PI) : 0;   // AT10-50, what-if in prose
  const fe75X = X.L_mij ? Math.sqrt(2 * 1.9e6 / X.L_mij / V.mSX_piesa) / (2 * Math.PI) : 0;
  const beltAlesX = X.belt ? X.belt[V.belt_ales] : null;
  t[394] = () => {
    if (V.axX.tip === 'CR') return `Masa în translație a axei, cu piesă și în gol, redusă la arborele pinionului:`;
    const rigla = V.alung_X_mm > inp.ds ? 'poziționarea finală la B se face după stabilizare și se prevede rigla liniară (§4.4)' : 'poziționarea finală la B se face după stabilizare';
    const feB = Object.fromEntries(CAT.curele_AT10.map(b => [b.tip, X.belt[b.tip].fe_mid]));
    const maxFe = Math.max(...Object.values(feB));
    const listFe = CAT.curele_AT10.map(b => `${b.tip} — ${f(feB[b.tip], 1)} Hz`).join(', ');
    return `La mijlocul cursei: ${listFe}. ${maxFe < 30 ? `Pragul recomandat de 30 Hz nu îl atinge la mijloc nicio curea AT10 din catalog (nici AT10-75: fe = ${f(feB['AT10-75'], 1)} Hz).` : 'Doar curelele late ating pragul recomandat de 30 Hz.'} Se adoptă ${V.belt_X} (fe = ${f(feB[V.belt_X], 1)} Hz la mijloc — în domeniul „acceptabil pentru o axă de transport, cu măsuri”, 15–30 Hz), cu cele trei măsuri cerute de Îndrumar: regulatoarele axei X se acordează pentru poziția cea mai elastică (§5.2), ${rigla}; alungirea statică rămâne sub ±${fN(inp.ds)} mm (${f(V.alung_X_mm, 2)} mm pe X${Y.tip === 'CD' ? `, ${f(V.alung_Y_mm, 2)} mm pe Y` : ''}), deci rigla liniară este o rezervă, nu o necesitate. Alternativa constructivă ar fi principiul „omega” (motorul pe cărucior, cureaua fixă la capete, ramuri de lungime constantă) sau cremaliera cu pinion.`;
  };
  t[406] = () => V.axX.tip === 'CR'
    ? `unde: Jtr = Jpinion = ${f(X.Jpinion * 1000, 2)}·10⁻³ kg·m² (calculat mai sus); Jc = 0,2·10⁻⁴; i = ${X.i}; mΣX·(dp/2)² = ${f(X.mr2_piesa, 3)} kg·m² cu piesă (calculat mai sus). Reductorul împarte inerția pinionului și a masei cu i² = ${X.i ** 2}; inerția lui J1 = 0,1·10⁻⁴ kg·m² rămâne la intrare, neîmpărțită. Inerția exterioară rotorului, cu piesă:`
    : `unde: ρ = 7850 kg/m${E3} \u2014 densitatea oțelului (valoare adoptată, proprietate de material); dp/2 = ${f(X.dp_m / 2, 5)} m \u2014 raza primitivă a roții; b = ${f(V.bw_X, 3)} m \u2014 lățimea curelei ${V.belt_X} (tabelul A.8); S = ${fN(inp.SX,4)} m \u2014 cursa (fișa individuală); 0,3 m \u2014 capetele curelei (Îndrumar, §2.6.2); m′ = ${fN(V.mp_belt_X)} kg/m \u2014 masa pe metru a curelei ${V.belt_X} (tabelul A.8); mΣX = ${fN(V.mSX_piesa)} kg cu piesă, ${fN(V.mSX_gol)} kg în gol (§2.1). Toate se reduc la arborele motorului împărțind la i² \u2014 elementele rotative ale transmisiei împreună cu cupla dintre motor și reductor (Jc = ·10⁻⁴ kg·m², , Îndrumar, §2.6.1):`;
  t[412] = () => V.axX.tip === 'CR'
    ? `unde: Jred = J1 = 0,1·10⁻⁴ kg·m² \u2014 reductorul la intrare (tabelul A.4, nu se împarte la i²); (Jpinion + Jc)/i² = ${f(X.Jtr_plus_Jc_i2 / 1e-4, 2)}·10⁻⁴; mΣX·(dp/2)²/i² = ${f(X.mr2_i2_piesa / 1e-4, 1)}·10⁻⁴ cu piesă, ${f(X.mr2_i2_gol / 1e-4, 1)}·10⁻⁴ în gol. Jext = ${f(V.Jext_X / 1e-4, 1)}·10⁻⁴, respectiv ${f(V.Jext_X_gol / 1e-4, 1)}·10⁻⁴ kg·m² intră în tabelul 2.5 și în verificarea raportului de inerții (§3.3).`
    : `unde: Jtr = Jroți + mcurea(dp/2)${E2} = (${f(X.Jroti / 1e-4, 1)} + ${f(X.Jcurea / 1e-4, 1)})·10${M4} kg·m${E2} \u2014 roțile și cureaua (calculate mai sus); m rtr${E2} = ${f(X.mr2_piesa, 4)} kg·m${E2} \u2014 masa cu piesă redusă la arborele roții (calculată mai sus); i = ${X.i} \u2014 raportul reductorului (adoptat mai sus). În gol, masa redusă la motor este ${f(X.mr2_gol, 4)}/${X.i ** 2} = ${f(X.mr2_i2_gol / 1e-4, 2)}·10${M4} kg·m${E2}. Reductorul împarte inerția de ${f(X.mr2_piesa, 3)} kg·m${E2} de la roată cu ${X.i ** 2}: fără el, niciun motor din catalog nu ar putea accelera această axă cu un raport de inerții acceptabil.`;

  // ---------- §2.4.3 axa X \u2014 cremalieră cu pinion (v15): paragrafele care nu există în varianta cu curea ----------
  if (V.axX.tip === 'CR') {
    t[345] = () => `2.4.3. Axa X \u2014 cremalieră cu pinion și reductor`;
    t[346] = () => {
      const LcX = inp.SX + 0.10;                                   // distanța de flambaj ipotetică
      const dr40 = 34.4;                                          // ȘB 40×20 (tabelul A.6)
      const ncrSb40 = 18.9 * dr40 / ((LcX * 1000) ** 2) * 1e7;    // turația critică a celui mai gros șurub
      const nsSb40 = 60 * X.vmax4 / 0.020;                        // turația lui la vmax
      const cmij = 0.80e6 * (2 / ((inp.SX + 0.3) / 2));           // AT10-32 la mijlocul cursei
      const femij = Math.sqrt(cmij / V.mSX_piesa) / (2 * Math.PI);
      return `La cursa de ${fN(inp.SX)} m un șurub cu bile ar cădea complet la turația critică \u2014 cu Lc ≈ ${fN(LcX)} m, chiar ȘB 40×20 ar avea ncr ≈ ${fi(ncrSb40)} rot/min, față de ns = ${fi(nsSb40)} rot/min ✗ \u2014; de aceea fișa prescrie cremalieră cu pinion (Îndrumar, §2.6.3): motor \u2192 reductor planetar \u2192 pinion \u2192 cremalieră fixată pe grinda portalului. Pinionul cu modulul m și z dinți are dp = m·z (tabelul A.7), cu reductor planetar: rred = dp/(2i) și ηcr = 0,95. Pentru fiecare pinion din tabelul A.7 se calculează turația pinionului nr = 60vmax/(π·dp) și raportul i (cel mai mare din catalog cu nr·i ≤ ${fi(V.n_lim)}); se reține pinionul cu turația motorului cea mai apropiată de limită, pentru că atunci raza de raportare dp/(2i) și inerția reflectată m(dp/2i)² sunt minime. Pinionul care ține motorul cel mai sus sub limită este ${X.pinion} (dp = ${fN(X.dp_mm)} mm); turația lui la viteza maximă:`;
    };
    t[347] = () => `Turația pinionului la viteza maximă:`;
    t[350] = () => `Turația motorului cu raportul i = ${X.i} și, pentru comparație, cu raportul i = ${X.i_next} din catalog:`;
    t[355] = () => `Raza de raportare, cu (2.11):`;
    t[359] = () => `Tabelul 2.4. Alegerea pinionului și a raportului pentru axa X`;
    t[361] = () => ``;
    t[362] = () => `Se adoptă pinionul ${X.pinion} (dp = ${fN(X.dp_mm)} mm, Ft,adm = ${fiS(X.Ft_adm)} N, tabelul A.7) și reductorul planetar RP-060 cu i = ${X.i}, o treaptă (tabelul A.4): ηred = ${fN(X.eta_red)}, Jred = J1 = 0,1·10⁻⁴ kg·m² la intrare, MN = 18 N·m, Mmax = 30 N·m, nin,max = 6000 rot/min, joc ${X.rp_joc_std} arcmin standard (${X.rp_joc_R} arcmin varianta -R). Randamentul lanțului: η = ηc·ηred = 0,95·${fN(X.eta_red)} = ${fN(X.eta)}. Mărimea reductorului se verifică la cuplul de vârf la ieșire (Îndrumar, §2.6.2) \u2014 forța de vârf transmisă prin raza pinionului, cu pierderile cremalierei:`;
    t[365] = () => `Cu rezerva de 20 % cerută la angrenaje (șocurile dinților la inversarea sensului):`;
    t[372] = () => `Forța pe dinți. Pinionul m3, din oțel călit clasa 6, duce forța tangențială admisă Ft,adm = ${fiS(X.Ft_adm)} N (tabelul A.7). Cu coeficientul de siguranță al angrenării:`;
    t[380] = () => `unde: joc = ${X.rp_joc_std}, respectiv ${X.rp_joc_R} arcmin — RP-060 cu o treaptă, standard și varianta -R (tabelul A.4, rândul RP-060, coloana pentru o treaptă); dp/2 = ${f(X.dp_mm / 2, 1)} mm — raza primitivă (tabelul A.7, rândul ${X.pinion}). Ambele sub ±${fN(inp.ds)} mm ✓ — consumă ${f(100 * X.ds_joc_std / inp.ds, 0)} %, respectiv ${f(100 * X.ds_joc_R / inp.ds, 0)} % din eroarea admisă, deci varianta standard este suficientă (varianta -R rămâne rezervă). La jocul reductorului se adaugă jocul dintre dinți: se tratează prin pinion dublu pretensionat sau prin compensare în software (Îndrumar, §2.6.3). Deplasarea la o rotație și rezoluția:`;
    t[383] = () => `Deplasarea la o rotație a pinionului și a motorului (pinionul, prin reductor):`;
    t[388] = () => `Rezoluția teoretică cu encoderul absolut de 20 de biți (EA-20-12, tabelul A.11), frecvența de angrenare a dinților la vmax și lungimea cremalierei:`;
    t[393] = () => `unde: dp = ${f(X.dp_mm, 0)} mm — diametrul primitiv al pinionului ${X.pinion} (tabelul A.7); 2²⁰ = 1 048 576 — poziții pe rotație ale encoderului de 20 de biți (tabelul A.11, rândul EA-20-12); z = ${X.z_ales} dinți — pinionul ales (tabelul A.7); nr = ${f(X.nr, 1)} rot/min — turația pinionului la vmax (calculată mai sus); 0,3 m — marja de capăt a cremalierei, adoptată (cursa plus cursele de siguranță și tampoanele). Rezoluția ${f(Math.PI * X.dp_mm / X.i / 2**20, 4)} mm este cu mult sub ${f(inp.ds / 5, 2)} mm cerută ✓.`;
    t[394] = () => `Cremaliera este deci singura transmisie rigidă la această cursă — fișa o prescrie de aceea (Îndrumar, §2.6.3): nu există frecvență proprie joasă de evitat, iar bucla de poziție se poate acorda strâns (§5.2). Jocul dintre dinți se ține sub control prin pinion dublu pretensionat sau compensare în software, iar cremaliera se lubrifiază și se protejează de praf.`;
    t[395] = () => `*Inerțiile la arborele pinionului* (Îndrumar, §2.6.3). Pinionul, cilindru plin de oțel, cu lățimea b = ${fN(X.b_pinion * 1000)} mm (minimum uzual 10·m = 30 mm; se adoptă 40 mm pentru uzură):`;
    t[398] = () => `Pinionul, ca cilindru plin:`;
    t[401] = () => `Masa în translație a axei, cu piesă și în gol, redusă la arborele pinionului:`;
    t[406] = () => `unde: \u03C1 = 7850 kg/m\u00B3 \u2014 densitatea o\u021Belului (valoare adoptat\u0103, proprietate de material); dp/2 = ${f(X.dp_m / 2, 4)} m \u2014 raza primitiv\u0103 a pinionului (calculat\u0103 mai sus); b = ${f(X.b_pinion, 3)} m \u2014 l\u0103\u021Bimea pinionului; m\u03A3X = ${fN(V.mSX_piesa)} kg cu pies\u0103, ${fN(V.mSX_gol)} kg \u00EEn gol (§2.1). Toate se reduc la arborele motorului \u00EEmp\u0103r\u021Bind la i\u00B2 \u2014 elementele rotative ale transmisiei \u00EEmpreun\u0103 cu cupla dintre motor \u0219i reductor (Jc = 0,2·10\u207B\u2074 kg·m\u00B2, cap\u0103t de arbore sub 20 mm, \u00CEndrumar, §2.6.1):`;
    t[409] = () => `\u0219i masa \u00EEn transla\u021Bie cu pies\u0103:`;
    t[412] = () => `unde: Jtr = Jpinion = ${f(X.Jpinion / 1e-3, 2)}·10\u207B\u00B3 kg·m\u00B2 \u2014 pinionul (calculat mai sus); Jc = ${f(X.Jc / 1e-4, 1)}·10\u207B\u2074 kg·m\u00B2 \u2014 cupla motor-reductor; m\u03A3X·(dp/2)\u00B2 = ${f(X.mr2_piesa, 3)} kg·m\u00B2 cu pies\u0103 (calculat\u0103 mai sus); i = ${X.i} \u2014 raportul reductorului (adoptat mai sus). \u00CEn gol, masa redus\u0103 la motor este ${f(X.mr2_gol, 3)}/${X.i ** 2} = ${f(X.mr2_i2_gol, 3)} kg·m\u00B2. Reductorul \u00EEmparte iner\u021Bia de ${f(X.mr2_piesa, 3)} kg·m\u00B2 de la pinion cu ${X.i ** 2}: f\u0103r\u0103 el, niciun motor din catalog nu ar putea accelera aceast\u0103 ax\u0103 cu un raport de iner\u021Bii acceptabil.`;
  }
  if (V.axX.tip === 'CD') {
    // ---------- §2.4.3 axa X — curea dințată (mersul exemplului): argument → metodologie → dp → nr → nmot → rred ----------
    t[345] = () => `2.4.3. Axa X \u2014 curea dințată cu reductor`;
    t[346] = () => {
      const LcX = inp.SX + 0.10;                                   // distanța de flambaj ipotetică
      const sb25 = CAT.suruburi_SB.find(s => s.tip === 'ȘB 25×25'); // șurubul cu pasul cel mai mare util
      const ncrSb = 18.9 * sb25.dr / ((LcX * 1000) ** 2) * 1e7;    // turația critică a lui
      const nsSb = 60 * X.vmax4 / (sb25.P / 1000);                 // turația lui la vmax
      return `La cursa de ${fN(inp.SX)} m un șurub cu bile ar cădea la turația critică \u2014 cu Lc \u2248 ${fN(LcX)} m, chiar ${sb25.tip} ar avea ncr \u2248 ${fi(ncrSb)} rot/min, faț\u0103 de ns = ${fi(nsSb)} rot/min \u2014, de aceea fi\u0219a prescrie curea din\u021bat\u0103 cu reductor (Îndrumar, §2.6.2). Pentru fiecare roat\u0103 din catalog (z = 20, 25, 32, 40) se calculeaz\u0103 tura\u021bia ro\u021bii nr = 60vmax/(\u03C0\u00B7dp) \u0219i raportul i \u2014 cel mai mare din catalog (3, 4, 5, 7, 10 cu o treapt\u0103; 12, 16, 20, 25, 40, 50, 100 cu dou\u0103 trepte) cu nr\u00B7i \u2264 ${fi(V.n_lim)}; se re\u021bine perechea cu tura\u021bia motorului cea mai apropiat\u0103 de limit\u0103, pentru c\u0103 atunci raza de raportare dp/(2i) \u0219i iner\u021bia reflectat\u0103 m(dp/2i)\u00B2 sunt minime.`;
    };
    t[347] = () => `Lanțul complet pentru roata reținută, z = ${X.z_ales} \u2014 diametrul primitiv:`;
    t[350] = () => `Turația roții la viteza maximă, apoi turația motorului cu raportul i = ${X.i} \u2014 cel mai mare din catalog care ține nmot sub ${fi(V.n_lim)} rot/min:`;
    t[388] = () => `Cureaua ${V.belt_X} dă acolo:`;
    t[362] = () => `Se adoptă roata z = ${X.z_ales} (dp = ${f(X.dp, 1)} mm) și reductorul planetar RP-060 cu i = ${X.i} (tabelul A.4): ${X.i_1t ? 'o treaptă, ηred = 0,97, Jred = J1 = 0,1·10⁻⁴ kg·m², joc 8 arcmin standard (3 arcmin varianta -R)' : 'două trepte, ηred = 0,94, Jred = J2 = 0,08·10⁻⁴ kg·m², joc 10 arcmin standard (5 arcmin varianta -R)'}, MN = 18 N·m, Mmax = 30 N·m, nin,max = 6000 rot/min. Randamentul lanțului: η = ηc·ηred = 0,96·${fN(X.eta_red)} = ${fN(X.eta)}. Mărimea reductorului se verifică la cuplul de vârf la ieșire (Îndrumar, §2.6.2) \u2014 forța de vârf a axei, transmisă prin raza roții, cu pierderile curelei:`;
    // jocul reductorului (formulele 376/378): introducerea și unde-ul lor
    if (V.axY.tip === 'SB') {
      // SB-Y + CD-X: inerțiile la arborele roții, în ordinea exemplului (mr → Jroți → mr2 p/g → …)
      t[395] = () => `*Inerțiile la arborele roții* (Îndrumar, §2.6.2). Masa unei roți pline de oțel, cu lățimea curelei:`;
      t[398] = () => `Cele două roți, ca cilindri plini:`;
      t[401] = () => `Masa curelei (două ramuri, fiecare de lungimea cursei plus capetele): mcurea = 2·(${fN(inp.SX)}+0,3)·${fN(V.mp_belt_X)} = ${f(X.mcurea, 3)} kg, redusă la arborele roții ca masă în translație: mcurea·(dp/2)${E2} = ${f(X.mcurea, 3)}·${f(X.dp_m / 2, 5)}${E2} = ${f(X.Jcurea / 1e-4, 1)}·10${M4} kg·m${E2}. Masa în translație a axei, cu piesă și în gol, redusă la arborele roții:`;
      t[409] = () => `și masa în translație cu piesă:`;
    }
  }

  if (V.axX.tip === 'CR') {
    t[394] = () => 'Fișa impune cremaliera pe X. Precizia la inversarea sensului depinde atât de jocul reductorului, cât și de jocul angrenajului. Compensarea se stabilește după măsurarea erorii de poziționare.';
    const original406 = t[406];
    t[406] = () => original406().split('Toate se reduc')[0] + `În modelul din relația (2.14), inerțiile pinionului și cuplei se reduc prin împărțire la i². Pentru cuplă s-a adoptat Jc = ${f(V.axX.Jc*1e4,1)}·10⁻⁴ kg·m². Rezultă`;
  }
  const friction=t[159];
  t[159]=()=>friction().split('(fișa individuală); pe X')[0].split('Frecarea ghidajelor este')[0]+` (fișa individuală). Cu piesă, contribuția ghidajelor la rezistența totală este de ${f(100*V.Ff_ghidaj_Y_piesa/V.FfY_piesa,1)} % pe Y și de ${f(100*V.Ff_ghidaj_X_piesa/V.FfX_piesa,1)} % pe X. În model nu se aplică forțe tehnologice suplimentare.`;
  if(V.axY.tip==='SB'){
    const screw=t[324];
    t[324]=()=>screw().split('Șurubul lung')[0]+`Inerția șurubului este ${f(V.axY.Js*1e4,2)}·10⁻⁴ kg·m², iar cea a rotorului ${V.motY.tip} este ${f(V.motY['Jr_1e-4'],2)}·10⁻⁴ kg·m² (A1). Pentru cupla elastică se adoptă valoarea următoare.`;
  }
  if(V.axX.tip==='CR'){
    t[393]=()=>`Pinionul are ${V.axX.z_ales} dinți și se rotește cu ${f(V.axX.nr,1)} rot/min la viteza maximă. La fiecare capăt se rezervă preliminar ${f(V.endAllowanceX,2)} m, conform estimării de oprire din §5.4, rotunjită în sus la centimetru. Lungimea utilă rezultată trebuie completată cu spațiul constructiv pentru angrenare și tampoane. Rezoluția teoretică este ${f(V.dsr_X*1e5,3)}·10⁻⁵ mm pentru encoderul de 20 de biți.`;
    const pin=t[412];
    t[412]=()=>pin().split('În gol, masa redusă')[0]+`În gol, inerția echivalentă a masei în translație, redusă la motor, este ${f(V.axX.mr2_i2_gol*1e4,2)}·10⁻⁴ kg·m².`;
  }
  return t;
}

module.exports = { buildA, fp, fiS, fiN, MIN };
