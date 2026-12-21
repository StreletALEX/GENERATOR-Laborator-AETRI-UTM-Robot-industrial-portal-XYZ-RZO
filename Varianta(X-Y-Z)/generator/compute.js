// compute.js — full calculation chain for the portal robot project (X-Y-Z)
// Mirrors the Îndrumar formulas exactly as used in the variant-20 model document.
// Usage: node compute.js 20   (validation against the document)
//        node compute.js 13   (the user's variant)

const CAT = require('./data/catalog.json');
const g = CAT.constant.g;

// ---------- helpers ----------
const r1 = x => Math.round(x * 10) / 10;
const r2 = x => Math.round(x * 100) / 100;
const r3 = x => Math.round(x * 1000) / 1000;
const r0 = x => Math.round(x);
// Romanian formatting: decimal comma
const fmt = (x, dec) => x.toFixed(dec).replace('.', ',');

function getInputs(v) {
  const saved=JSON.parse(require('fs').readFileSync(require.resolve('./data/variants.json'),'utf8'))[v]
    || require('./data/legacy_inputs.json')[v];
  if(!saved)throw Error('Varianta nu există în registru. Specificați fișierul CSV cu --data.');
  return {...saved};
}

function compute(inp,layout={x:.15,y:0,z:0,pass:0}) {
  inp = {trans_X:'CD', trans_Y:'CD', trans_Z:'SB', ...inp};
  if (inp.trans_X === 'CP') inp.trans_X = 'CR';
  if (!['CD','CR'].includes(inp.trans_X) || !['CD','SB'].includes(inp.trans_Y) || inp.trans_Z !== 'SB')
    throw Error('Transmisie neimplementată. X admite CD sau CP/CR, Y CD sau SB, Z SB.');
  if(inp.trans_X==='CD' && inp.trans_Y==='SB'){
    for(const key of ['SX','SY','hZ','tX','tY','tZ','aadm','ds','Lh','mp','mX','mY','mZ','mg','mu','F0X','F0Y','F0Z','tp','alpha','Tamb']){
      const x=inp[key];
      if(!Number.isFinite(x) || (key!=='Tamb'&&x<0) || (['SX','SY','hZ','tX','tY','tZ','aadm','ds','Lh','mp','mX','mY','mZ'].includes(key)&&x===0) || (key==='alpha'&&x>1))throw Error('Valoare lipsă sau invalidă în fișă: '+key);
    }
    if(inp.U_retea!=null&&![230,400].includes(inp.U_retea)) throw Error('Alimentare în afara catalogului: '+inp.U_retea);
  }
  const V = {}; // all computed values, named after the document
  V.inp = inp;

  // ---------- §1.2 cycle ----------
  V.N_min = inp.N_min || null;                                 // cerință de productivitate din fișă (opțională)
  V.Tc = 4 * inp.tZ + 2 * Math.max(inp.tX, inp.tY) + 2 * inp.tp;         // 9,8 / 8,9
  V.N_cicluri = 3600 / V.Tc;                                              // 367 / ~404
  V.thold_p = Math.max(inp.tX, inp.tY) + inp.tp;
  V.thold_g = V.thold_p;
  V.sum_check = 4 * inp.tZ + 2 * V.thold_p;                               // == Tc

  // ---------- §1.4 kinematics per axis (trapezoid, equal thirds) ----------
  const kin = (S, t) => ({
    ta: t / 3,
    vmax: 3 * S / (2 * t),
    a: 9 * S / (2 * t * t),
    tmin: Math.sqrt(9 * S / (2 * inp.aadm)),
  });
  V.kinZ = kin(inp.hZ, inp.tZ);
  V.kinY = kin(inp.SY, inp.tY);
  V.kinX = kin(inp.SX, inp.tX);
  V.a_rez = Math.sqrt(V.kinX.a ** 2 + V.kinY.a ** 2);                     // resultant X-Y

  // ---------- §2.1 masses ----------
  V.mmort = inp.mZ + inp.mg;                        // dead mass on Z
  V.mcw = inp.alpha * V.mmort;                      // counterweight
  V.mSZ_gol = inp.mZ + inp.mg + V.mcw;
  V.mSZ_piesa = inp.mZ + inp.mg + inp.mp + V.mcw;
  V.mSY_gol = inp.mY + V.mSZ_gol;
  V.mSY_piesa = inp.mY + V.mSZ_piesa;
  V.mSX_gol = inp.mX + V.mSY_gol;
  V.mSX_piesa = inp.mX + V.mSY_piesa;
  V.pct_cw_X = 100 * V.mcw / V.mSX_piesa;           // counterweight share of X mass
  V.pct_cw_Y = 100 * V.mcw / V.mSY_piesa;

  // ---------- §2.2 statics ----------
  V.FG_piesa = (V.mmort + inp.mp - V.mcw) * g;
  V.FG_gol = (V.mmort + 0 - V.mcw) * g;
  V.FG_fara_cw = (V.mmort + inp.mp - 0) * g;
  V.FfY_gol = inp.mu * V.mSY_gol * g + inp.F0Y;
  V.FfY_piesa = inp.mu * V.mSY_piesa * g + inp.F0Y;
  V.FfX_gol = inp.mu * V.mSX_gol * g + inp.F0X;
  V.FfX_piesa = inp.mu * V.mSX_piesa * g + inp.F0X;
  V.Ff_ghidaj_Y_gol = inp.mu * V.mSY_gol * g;   // guide friction component (for prose 6–16 N)
  V.Ff_ghidaj_Y_piesa = inp.mu * V.mSY_piesa * g;
  V.Ff_ghidaj_X_gol = inp.mu * V.mSX_gol * g;
  V.Ff_ghidaj_X_piesa = inp.mu * V.mSX_piesa * g;

  // ---------- §2.3 dynamics ----------
  V.FdinZ_gol = V.mSZ_gol * V.kinZ.a;
  V.FdinZ_piesa = V.mSZ_piesa * V.kinZ.a;
  V.FdinY_gol = V.mSY_gol * V.kinY.a;
  V.FdinY_piesa = V.mSY_piesa * V.kinY.a;
  V.FdinX_gol = V.mSX_gol * V.kinX.a;
  V.FdinX_piesa = V.mSX_piesa * V.kinX.a;

  // phases Z (s=+1 up, -1 down): F = s·FG + Ff ± Fdin
  const phZ = (s, FG, Fdin, acc) => s * FG + inp.F0Z + (acc ? Fdin : -Fdin);
  V.F_Z = {
    cob_gol_acc: phZ(-1, V.FG_gol, V.FdinZ_gol, true),
    cob_gol_mu: -V.FG_gol + inp.F0Z,
    cob_gol_frn: phZ(-1, V.FG_gol, V.FdinZ_gol, false),
    rid_piesa_acc: phZ(+1, V.FG_piesa, V.FdinZ_piesa, true),
    rid_piesa_mu: V.FG_piesa + inp.F0Z,
    rid_piesa_frn: phZ(+1, V.FG_piesa, V.FdinZ_piesa, false),
    cob_piesa_acc: phZ(-1, V.FG_piesa, V.FdinZ_piesa, true),
    cob_piesa_mu: -V.FG_piesa + inp.F0Z,
    cob_piesa_frn: phZ(-1, V.FG_piesa, V.FdinZ_piesa, false),
    rid_gol_acc: phZ(+1, V.FG_gol, V.FdinZ_gol, true),
    rid_gol_mu: V.FG_gol + inp.F0Z,
    rid_gol_frn: phZ(+1, V.FG_gol, V.FdinZ_gol, false),
  };
  V.Fmax_Z = V.F_Z.rid_piesa_acc;
  const phH = (Ff, Fdin, acc, back) => back ? -Ff - (acc ? Fdin : -Fdin) : Ff + (acc ? Fdin : -Fdin);
  V.F_Y = {
    dus_acc: phH(V.FfY_piesa, V.FdinY_piesa, true),
    dus_mu: V.FfY_piesa,
    dus_frn: phH(V.FfY_piesa, V.FdinY_piesa, false),
    int_acc: phH(V.FfY_gol, V.FdinY_gol, true),
    int_mu: V.FfY_gol,
    int_frn: phH(V.FfY_gol, V.FdinY_gol, false),
  };
  V.Fmax_Y = V.F_Y.dus_acc;
  V.F_X = {
    dus_acc: phH(V.FfX_piesa, V.FdinX_piesa, true),
    dus_mu: V.FfX_piesa,
    dus_frn: phH(V.FfX_piesa, V.FdinX_piesa, false),
    int_acc: phH(V.FfX_gol, V.FdinX_gol, true),
    int_mu: V.FfX_gol,
    int_frn: phH(V.FfX_gol, V.FdinX_gol, false),
  };
  V.Fmax_X = V.F_X.dus_acc;

  // ---------- §2.4.1 axis Z: ball screw ----------
  const nN_familie = 3000;                    // SM family rated speed (A.1)
  V.nN_family=nN_familie;
  V.n_lim = 0.95 * nN_familie;                // 2850 rot/min
  // pitch candidates from catalog (unique pitches, smallest first)
  const pitches = [...new Set(CAT.suruburi_SB.map(s => s.P))].sort((a, b) => a - b);
  V.ns_candidates = pitches.map(P => ({ P, ns: 60 * V.kinZ.vmax / (P / 1000) }));
  // choose smallest pitch whose ns <= limit; screw = catalog entry with that pitch (unique per pitch at d0=16)
  const P_ales = pitches.find(P => 60 * V.kinZ.vmax / (P / 1000) <= V.n_lim);
  V.surub = CAT.suruburi_SB.find(s => s.P === P_ales && s.d0 === 16) || CAT.suruburi_SB.find(s => s.P === P_ales);
  if(inp.trans_X==='CR' && inp.trans_Y==='CD'){
    const lc=(inp.hZ+.10+2*layout.z)*1000;
    const loads=Object.values(V.F_Z);
    const fm=Math.cbrt(loads.reduce((sum,F,i)=>sum+Math.abs(F)**3*(i%3===1?2:1),0)/16);
    V.screwTrials=CAT.suruburi_SB.slice().sort((a,b)=>a.P-b.P||a.d0-b.d0).map(s=>{
      const n=60000*V.kinZ.vmax/s.P, max=.8*18.9*s.dr*1e7/lc**2;
      const life=(s.Ca/fm)**3*1e6/(60*n*8*inp.tZ/3/V.Tc);
      const ok=n<=V.n_lim && s.d0*n<=70000 && n<=max && life>=inp.Lh &&
        V.Fmax_Z<=Math.min(s.C0a/2,10.2*s.dr**4*1e4/lc**2);
      return {s,n,max,ok};
    });
    V.surub=V.screwTrials.find(t=>t.ok)?.s;
  }
  if(!V.surub)throw Error("Axa Z: niciun pas din catalog nu acoperă viteza cerută. Verificați cursa și timpul.");
  V.ns = 60 * V.kinZ.vmax / (V.surub.P / 1000);
  V.rred_Z = (V.surub.P / 1000) / (2 * Math.PI);           // m
  V.L_surub = inp.hZ + 0.15 + 2*layout.z;                                // m
  V.Lc = inp.hZ + 0.10 + 2*layout.z;                                     // m
  V.Lc_mm = V.Lc * 1000;
  V.d0n = V.surub.d0 * V.ns;                                // mm·rot/min <= 70000
  const fn = 18.9, fk = 20.4;                               // încastrat–rezemat (A.7 doc)
  V.ncr = fn * V.surub.dr / (V.Lc_mm ** 2) * 1e7;
  V.ncr_adm = 0.8 * V.ncr;
  V.Fk = fk * (V.surub.dr ** 4) / (V.Lc_mm ** 2) * 1e4;
  V.Fk_adm = 0.5 * V.Fk;
  V.C0a_adm = V.surub.C0a / 2;
  // average speed on cycle (12 portions of tZ/3, 4 moves; holds contribute 0)
  V.ti_Z = inp.tZ / 3;
  const n_rampa = V.ns / 2;
  V.nm_Z = (4 * (n_rampa + V.ns + n_rampa) * V.ti_Z) / V.Tc;
  // cubic mean load from the 12 Z-portions (|F|, same n per portion type)
  const Zrows = [
    V.F_Z.cob_gol_acc, V.F_Z.cob_gol_mu, V.F_Z.cob_gol_frn,
    V.F_Z.rid_piesa_acc, V.F_Z.rid_piesa_mu, V.F_Z.rid_piesa_frn,
    V.F_Z.cob_piesa_acc, V.F_Z.cob_piesa_mu, V.F_Z.cob_piesa_frn,
    V.F_Z.rid_gol_acc, V.F_Z.rid_gol_mu, V.F_Z.rid_gol_frn,
  ];
  const ns_portiuni = [n_rampa, V.ns, n_rampa]; // per move: acc, uniform, dec
  let sumF3 = 0, sumnt = 0;
  Zrows.forEach((F, i) => {
    const n_i = ns_portiuni[i % 3];
    sumF3 += Math.abs(F) ** 3 * n_i * V.ti_Z;
    sumnt += n_i * V.ti_Z;
  });
  V.Fm_Z = Math.cbrt(sumF3 / sumnt);
  V.L10_Z = (V.surub.Ca / V.Fm_Z) ** 3 * 1e6;              // rotations
  V.L10h_Z = V.L10_Z / (60 * V.nm_Z);                       // hours
  V.Js = V.surub['Jp_1e-4'] * 1e-4 * V.L_surub;             // kg·m²
  V.Jc = 0.2e-4;                                            // coupling (Îndrumar §2.6.1)
  V.mr2_Z_piesa = V.mSZ_piesa * V.rred_Z ** 2;
  V.mr2_Z_gol = V.mSZ_gol * V.rred_Z ** 2;

  // ---------- §2.4.2 / §2.4.3 axes Y, X: transmission per fișa ----------
  // CD = curea dințată + reductor planetar; SB = șurub cu bile (i = 1); CR = cremalieră + reductor
  const eta_c = CAT.constant.eta_curea;                     // 0,96
  const eta_cr = CAT.constant.eta_cremaliera;               // 0,95
  const eta_red1 = CAT.RP_randamente['1_treapta'];           // 0,97 (1 treaptă)
  const eta_red2 = 0.94;                                    // 2 trepte RP
  V.eta_lant = eta_c * eta_red2;                            // belt chain η (CD variants)
  const ratios2 = CAT.RP_rapoarte['2_trepte'];              // [12,16,20,...]
  const allRatios = [...CAT.RP_rapoarte['1_treapta'], ...ratios2];
  const beltAxis = (kin, S, m_piesa, m_gol, Fmax, Ff_piesa, Ff_gol, F) => {
    const A = {};
    A.tip = 'CD';
    A.Jc = V.Jc;                                             // coupling default (0,2·10⁻⁴); the motor flange may raise it to 0,6·10⁻⁴
    A.vmax4 = Number(kin.vmax.toFixed(4));                  // doc uses 4-dec vmax here
    A.S = S; A.m_piesa = m_piesa;
    // table of wheels (the AT10 wheels of the catalog extract: 20, 25, 32, 40):
    // for each z, the largest catalog ratio keeping nmot <= limit
    const allRatiosAdopt = [...CAT.RP_rapoarte['1_treapta'], ...CAT.RP_rapoarte['2_trepte']];
    A.wheels = [20, 25, 32, 40].map(z => {
      const dp = z * 10 / Math.PI;                          // mm
      const nr = 60 * kin.vmax / (Math.PI * dp / 1000);
      // largest ratio from the FULL catalog (1- and 2-stage) keeping nmot <= limit
      const i_ales = [...allRatiosAdopt].reverse().find(i => nr * i <= V.n_lim) || allRatiosAdopt[0];
      return { z, dp, nr, i: i_ales, nmot: nr * i_ales, rred: dp / 2 / i_ales };
    });
    // adopted wheel: nmot under the limit AND the reducer inside its peak rating
    // (1,2·Mout ≤ Mmax); among these the largest nmot (closest to the limit = smallest
    // rred and reflected inertia), on ties use the larger wheel as a design preference.
    const RP60 = CAT.reductoare_RP.find(r => r.tip === 'RP-060');
    const wheelOk = w => w.nmot <= V.n_lim && 1.2 * Fmax * (w.dp / 1000 / 2) / eta_c <= RP60.Mmax;
    const pool = A.wheels.filter(wheelOk).length ? A.wheels.filter(wheelOk) : A.wheels.filter(w => w.nmot <= V.n_lim);
    if(!pool.length) throw Error('Axa '+A.tip+': nicio roată nu respectă limita de turație');
    A.feasibleWheels=pool.filter(wheelOk);
    const best = pool.reduce((a, b) => (b.nmot > a.nmot || (b.nmot === a.nmot && b.i > a.i)) ? b : a);
    A.z_ales = best.z; A.dp = best.dp; A.dp_m = best.dp / 1000; A.nr = best.nr; A.i = best.i;
    A.nr_full = 60 * kin.vmax / (Math.PI * A.dp_m);
    A.i_next = allRatiosAdopt[allRatiosAdopt.indexOf(A.i) + 1] ?? null;   // next larger ratio (for the limit check)
    A.nmot = A.nr * A.i;
    A.nmot_i16 = A.nr * 16;
    A.rred = A.dp_m / 2 / A.i;                              // m
    A.i_1t = CAT.RP_rapoarte['1_treapta'].includes(A.i);    // one- or two-stage RP
    A.eta_red = A.i_1t ? eta_red1 : eta_red2;               // 0,97 / 0,94 (tabelul A.4)
    A.eta = eta_c * A.eta_red;                              // chain η (curea × reductor)
    A.rp_joc_std = A.i_1t ? 8 : 10;                          // arcmin (tabelul A.4)
    A.rp_joc_R = CAT.RP_joc_redus_arcmin[A.i_1t ? '1_treapta' : '2_trepte'];
    A.Jred_input = CAT.reductoare_RP.find(r => r.tip === 'RP-060')[A.i_1t ? 'J1_1e-4' : 'J2_1e-4'] * 1e-4;
    A.ds_joc_std = A.rp_joc_std / 60 * Math.PI / 180 * (A.dp / 2);
    A.ds_joc_R = A.rp_joc_R / 60 * Math.PI / 180 * (A.dp / 2);
    A.i_adoptat_ok = A.nmot <= V.n_lim && (A.i_next === null || A.nr * A.i_next > V.n_lim);
    // gearbox checks
    A.Mout_peak = Fmax * (A.dp_m / 2) / eta_c;
    A.Mout_peak_12 = 1.2 * A.Mout_peak;
    const Mout_of = (Fv) => Fv > 0 ? Fv * (A.dp_m / 2) / eta_c : Fv * (A.dp_m / 2) * eta_c;
    A.Mout_faze = [F.dus_acc, F.dus_mu, F.dus_frn, F.int_acc, F.int_mu, F.int_frn].map(Mout_of);
    const ti = { Y: inp.tY / 3, X: inp.tX / 3 }[axisName];
    A.ti = ti;
    A.Mout_ech = Math.sqrt(A.Mout_faze.reduce((s, M) => s + M * M, 0) * ti / V.Tc);
    // belt: force condition then rigidity at mid-course
    A.F_belt_min = 1.3 * Fmax;
    A.L1_end = kin===V.kinY ? (layout.y || .15) : layout.x;
    A.L_mij = S/2 + A.L1_end;
    const beltCalc = (csp_1e6, m) => {
      const c_mid = csp_1e6 * 1e6 * (1 / A.L_mij + 1 / A.L_mij);
      const fe_mid = Math.sqrt(c_mid / m) / (2 * Math.PI);
      return { c_mid, fe_mid };
    };
    A.belt = {};
    for (const b of CAT.curele_AT10) A.belt[b.tip] = { ...beltCalc(b.csp_1e6, m_piesa), Fadm: b.Fadm, csp: b.csp_1e6, mp: b.mp_kg_m, b: b.b_mm };
    // end-of-course (32 mm belt) for the stiffest check
    const csp32 = 0.80e6;
    A.c_capat = csp32 * (1 / 0.15 + 1 / (S + 0.15));
    A.fe_capat = Math.sqrt(A.c_capat / m_piesa) / (2 * Math.PI);
    // inertia at wheel shaft
    A.mr = CAT.constant.rho_otel * Math.PI * (A.dp_m / 2) ** 2 * 0.032;   // steel wheel, b=32
    A.Jroti = A.mr * (A.dp_m / 2) ** 2;                                    // 2 × ½ m r² = m r²
    A.mcurea = 2 * (S + 0.3) * 0.14;
    A.Jcurea = A.mcurea * (A.dp_m / 2) ** 2;
    A.mr2_piesa = m_piesa * (A.dp_m / 2) ** 2;
    A.mr2_gol = m_gol * (A.dp_m / 2) ** 2;
    A.Jtr_plus_Jc_i2 = (A.Jroti + A.Jcurea + V.Jc) / (A.i ** 2);
    A.mr2_i2_piesa = A.mr2_piesa / (A.i ** 2);
    A.mr2_i2_gol = A.mr2_gol / (A.i ** 2);
    // unified chain fields (used by loadDiagrams / Jext / templates)
    A.Jtrans = A.Jtr_plus_Jc_i2;           // (Jtr + Jc)/i² at the motor shaft
    return A;
  };

  // §2.4.2 / §2.4.3 axis on ball screw (trans = 'SB'): mirror of §2.4.1, i = 1
  // (Îndrumar §2.6.1: pasul cel mai mic care trece de turație și de toate verificările)
  const fn_i_r = 18.9, fk_i_r = 20.4;      // încastrat–rezemat (tabelul A.7)
  const screwAxis = (kin, S, m_piesa, m_gol, F, Fmax, ti) => {
    const A = {};
    A.tip = 'SB';
    A.vmax4 = Number(kin.vmax.toFixed(4));
    A.S = S; A.m_piesa = m_piesa; A.m_gol = m_gol;
    A.i = 1; A.i_next = null; A.ti = ti;
    // pitch candidates (ascending); screw per pitch: prefer d0 = 16, else first catalog entry
    const pitches = [...new Set(CAT.suruburi_SB.map(s => s.P))].sort((a, b) => a - b);
    const Lc_mm = (S + 0.10 + 2*layout.y) * 1000;
    A.candidates = pitches.map(P => {
      const sc = CAT.suruburi_SB.find(s => s.P === P && s.d0 === 16) || CAT.suruburi_SB.find(s => s.P === P);
      // ns din vmax nerotunjit — ca în exemplu: ns(20) = 3115, nu 3116
      const ns = 60 * kin.vmax / (P / 1000);
      const ncr = fn_i_r * sc.dr / (Lc_mm ** 2) * 1e7;
      const cand = {
        P, sc, ns, ns_ok: ns <= V.n_lim,
        d0n: sc.d0 * ns, d0n_ok: sc.d0 * ns <= CAT.constant.limita_d0n,
        ncr, ncr_adm: 0.8 * ncr, ncr_ok: 0.8 * ncr >= ns,
        rred_mm: (P / 1000) / (2 * Math.PI) * 1000,
      };
      cand.ok = cand.ns_ok && cand.d0n_ok && cand.ncr_ok;
      return cand;
    });
    // provisional: smallest pitch passing the speed (and d0n) check — the narrative demotes
    // it if the critical-speed check fails; final: smallest passing all five checks
    A.prov = A.candidates.find(c => c.ns_ok && c.d0n_ok) || A.candidates[A.candidates.length - 1];
    const alec = A.candidates.find(c => c.ok) || A.candidates[A.candidates.length - 1];
    // Four rows in the report. Include the selected pitch even at low speeds.
    const idx=A.candidates.indexOf(alec);
    const start=Math.max(0,Math.min(idx-2,A.candidates.length-4));
    A.reportPitches=A.candidates.slice(start,start+4);
    A.pitchExamples=A.reportPitches.slice(idx===start?0:1,idx===start?3:4);
    A.ales = alec;
    A.prov_ok = A.prov.P === alec.P;
    A.surub = alec.sc; A.P = alec.P;
    A.ns = alec.ns; A.nmot = alec.ns;
    A.rred = (A.P / 1000) / (2 * Math.PI);
    A.rred_mm = A.rred * 1000;
    A.L = S + 0.15 + 2*layout.y; A.Lc = S + 0.10 + 2*layout.y; A.Lc_mm = Lc_mm;
    A.d0n = A.surub.d0 * A.ns;
    A.ncr = alec.ncr; A.ncr_adm = alec.ncr_adm;
    A.Fk = fk_i_r * (A.surub.dr ** 4) / (A.Lc_mm ** 2) * 1e4;
    A.Fk_adm = 0.5 * A.Fk;
    A.C0a_adm = A.surub.C0a / 2;
    A.eta = A.surub.eta;                                   // chain η (screw only, i = 1)
    // mean speed over the cycle: 2 moves (dus + întoarcere) × 3 portions
    // Preserve full precision in the speed and cubic load, as on Z.
    A.nm = 4 * A.ns * A.ti / V.Tc;
    const Fkeys = ['dus_acc', 'dus_mu', 'dus_frn', 'int_acc', 'int_mu', 'int_frn'];
    A.F_faze = Fkeys.map(k => F[k]);
    const ns_port = [A.ns/2, A.ns, A.ns/2];
    let sumF3 = 0, sumnt = 0;
    A.F_faze.forEach((Fv, i) => {
      sumF3 += Math.abs(Fv) ** 3 * ns_port[i % 3] * A.ti;
      sumnt += ns_port[i % 3] * A.ti;
    });
    A.Fm = Math.cbrt(sumF3 / sumnt);
    A.L10 = (A.surub.Ca / A.Fm) ** 3 * 1e6;                 // rotations
    A.L10h = A.L10 / (60 * A.nm);                           // hours
    A.Js = A.surub['Jp_1e-4'] * 1e-4 * A.L;                 // kg·m²
    // cupla per-axă (Îndrumar §2.6.1 + exemplu): burduf mare, Jc = 0,6·10⁻⁴, pentru capăt de arbore ≥ 25 mm
    A.Jc = A.surub.d0 >= 25 ? 0.6e-4 : 0.2e-4;
    A.mr2_piesa = m_piesa * A.rred ** 2;
    A.mr2_gol = m_gol * A.rred ** 2;
    A.mr2_i2_piesa = A.mr2_piesa; A.mr2_i2_gol = A.mr2_gol; // i = 1
    A.Jtr_plus_Jc_i2 = A.Js + A.Jc;                         // (Jtr + Jc)/i² at i = 1
    A.Jtrans = A.Js + A.Jc;                                  // MJ term (motor shaft)
    A.Jred_input = 0;                                        // no reducer
    return A;
  };

  // §2.4.3 axis on rack & pinion (trans = 'CR'): treated cinematically as a belt with
  // small dp (Îndrumar §2.6.3): rred = dp/(2i), ηcr = 0,95, Ft,adm from tabelul A.7
  const rackAxis = (kin, S, m_piesa, m_gol, Fmax, F, ti) => {
    const A = {};
    A.tip = 'CR';
    A.Jc = V.Jc;                                             // coupling (0,2·10⁻⁴; the motor flange may raise it)
    A.vmax4 = Number(kin.vmax.toFixed(4));
    A.S = S; A.m_piesa = m_piesa; A.m_gol = m_gol;
    A.ti = ti;
    // pinion candidates: largest catalog ratio keeping nmot under the limit (Îndrumar rule)
    A.candidates = CAT.cremaliera_pinion.map(p => {
      const [mmod, zstr] = p.tip.split(' ');
      const z = parseInt(zstr.slice(1), 10);
      const dp_mm = p.dp_mm, dp_m = dp_mm / 1000;
      const nr = 60 * kin.vmax / (Math.PI * dp_m);
      let i = allRatios[0];
      for (const r of allRatios) { if (nr * r <= V.n_lim) i = r; else break; }
      const i_next = allRatios[allRatios.indexOf(i) + 1] ?? null;
      return { tip: p.tip, mmod, z, dp_mm, dp_m, Ft_adm: p.Ft_adm, nr, i, i_next,
        nmot: nr * i, rred: dp_m / 2 / i };
    });
    // adopted pinion: the one allowing the largest motor speed under the limit
    const usable=A.candidates.filter(c=>c.nmot<=V.n_lim && 1.3*Fmax<=c.Ft_adm && 1.2*Fmax*c.dp_m/(2*eta_cr)<=30);
    const pool=usable.length?usable:A.candidates;
    let best=pool[0];
    for (const c of pool) if(c.nmot>best.nmot+1e-9 || (Math.abs(c.nmot-best.nmot)<1e-9 && c.Ft_adm>best.Ft_adm)) best=c;
    A.ales = best;
    A.pinion = best.tip; A.mmod = best.mmod; A.m_num = parseInt(best.mmod.slice(1), 10); A.z_ales = best.z; A.z = best.z;
    A.dp = best.dp_mm; A.dp_mm = best.dp_mm; A.dp_m = best.dp_m;
    A.Ft_adm = best.Ft_adm;
    A.nr = best.nr; A.i = best.i; A.i_next = best.i_next;
    A.nmot = best.nmot; A.rred = best.rred; A.rred_mm = best.rred * 1000;
    A.i_1t = CAT.RP_rapoarte['1_treapta'].includes(A.i);     // one- or two-stage RP
    A.eta_red = A.i_1t ? eta_red1 : eta_red2;
    A.rp_joc_std = A.i_1t ? 8 : 10;                          // RP-060, arcmin (tabelul A.4)
    A.rp_joc_R = CAT.RP_joc_redus_arcmin[A.i_1t ? '1_treapta' : '2_trepte'];
    A.eta = eta_cr * A.eta_red;                              // chain η (cremalieră × reductor)
    // reducer checks at the output shaft (Îndrumar §2.6.2): peak with 20 % reserve, RMS
    A.Mout_peak = Fmax * (A.dp_m / 2) / eta_cr;
    A.Mout_peak_12 = 1.2 * A.Mout_peak;
    const Mout_of = (Fv) => Fv > 0 ? Fv * (A.dp_m / 2) / eta_cr : Fv * (A.dp_m / 2) * eta_cr;
    A.Mout_faze = ['dus_acc', 'dus_mu', 'dus_frn', 'int_acc', 'int_mu', 'int_frn'].map(k => Mout_of(F[k]));
    A.Mout_ech = Math.sqrt(A.Mout_faze.reduce((s, M) => s + M * M, 0) * A.ti / V.Tc);
    // rack force check (Îndrumar §2.6.3): 1,3·Fmax ≤ Ft,adm
    A.F_13 = 1.3 * Fmax;
    A.Ft_ok = A.F_13 <= A.Ft_adm;
    // backlash at the carriage: reducer angular backlash seen through the pinion radius
    A.ds_joc_std = A.rp_joc_std / 60 * Math.PI / 180 * (A.dp_mm / 2);
    A.ds_joc_R = A.rp_joc_R / 60 * Math.PI / 180 * (A.dp_mm / 2);
    // pinion inertia: solid steel cylinder, width b = 40 mm (≥ 10·m for the module)
    A.b_pinion = 0.040;
    A.mr = CAT.constant.rho_otel * Math.PI * (A.dp_m / 2) ** 2 * A.b_pinion;
    A.Jpinion = 0.5 * A.mr * (A.dp_m / 2) ** 2;
    A.mr2_piesa = m_piesa * (A.dp_m / 2) ** 2;
    A.mr2_gol = m_gol * (A.dp_m / 2) ** 2;
    A.mr2_i2_piesa = A.mr2_piesa / (A.i ** 2);
    A.mr2_i2_gol = A.mr2_gol / (A.i ** 2);
    A.Jtr_plus_Jc_i2 = (A.Jpinion + V.Jc) / (A.i ** 2);
    A.Jtrans = A.Jtr_plus_Jc_i2;                              // (Jtr + Jc)/i² at the motor shaft
    A.Jred_input = CAT.reductoare_RP.find(r => r.tip === 'RP-060')['J1_1e-4'] * 1e-4;  // at input
    // per-revolution travel + tooth-meshing frequency (encoder §4.4, SLS §5.4, noise)
    A.depl_rot = Math.PI * A.dp_mm / A.i;                     // mm per motor revolution
    A.f_angaj = A.z * A.nr / 60;                              // Hz at vmax
    A.nr_sls = 60 * 0.25 / (Math.PI * A.dp_m);                // pinion rpm at vSLS = 0,25 m/s
    A.f_angaj_sls = A.z * A.nr_sls / 60;
    return A;
  };

  var axisName = 'Y';
  if ((inp.trans_Y || 'CD') === 'SB') {
    V.axY = screwAxis(V.kinY, inp.SY, V.mSY_piesa, V.mSY_gol, V.F_Y, V.Fmax_Y, inp.tY / 3);
  } else {
    V.axY = beltAxis(V.kinY, inp.SY, V.mSY_piesa, V.mSY_gol, V.Fmax_Y, V.FfY_piesa, V.FfY_gol, V.F_Y);
  }
  axisName = 'X';
  if ((inp.trans_X || 'CD') === 'CR') {
    V.axX = rackAxis(V.kinX, inp.SX, V.mSX_piesa, V.mSX_gol, V.Fmax_X, V.F_X, inp.tX / 3);
  } else {
    V.axX = beltAxis(V.kinX, inp.SX, V.mSX_piesa, V.mSX_gol, V.Fmax_X, V.FfX_piesa, V.FfX_gol, V.F_X);
  }
  // per-axis belt selection (runs when at least one axis is belt-driven)
  if (V.axY.tip === 'CD' || V.axX.tip === 'CD') {
  const _beltY = inp.belt_Y || null;
  const _beltX = inp.belt_X || null;
  const widths=[...CAT.curele_AT10].sort((a,b)=>a.b_mm-b.b_mm).map(b=>b.tip);
  const widest=widths[widths.length-1];
  // §2.6.2: transport axis, compare unrounded mid-stroke frequency.
  function chooseBelt(axis,requested){
    const a=V['ax'+axis];
    if(a.tip!=='CD') return widest;
    const valid=k=>a.belt[k].Fadm>=a.F_belt_min && a.belt[k].fe_mid>=15;
    const first=widths.find(valid);
    const key=requested || first || widest;
    if(!Object.hasOwn(a.belt,key)) throw Error('Curea '+axis+' absentă din catalog: '+key);
    a.beltStatus={manual:!!requested,valid:valid(key)};
    if(axis==='X'||V.axX.tip==='CR'){
      const index=widths.indexOf(key);
      a.trial=widths[index-1] || widths[index+1];
    }
    return key;
  }
  const _finalBeltX=chooseBelt('X',_beltX);
  const _finalBeltY=chooseBelt('Y',_beltY);
  V.belt_Y = _finalBeltY;
  V.belt_X = _finalBeltX;
  V.belt_ales = V.axX.tip==='CD' ? _finalBeltX : _finalBeltY;
  // apply per-axis belts (mcurea, Jcurea, c_capat, fe_capat, bw, mp_belt, Jroti, mr)
  const beltApply = [[V.axY, _finalBeltY, inp.SY], [V.axX, _finalBeltX, inp.SX]].filter(([A]) => A.tip === 'CD');
  for (const [A, beltTip, S] of beltApply) {
    const b = A.belt[beltTip];
    A.belt_ales = beltTip;
    const _bw = b.b / 1000;
    A.mr = CAT.constant.rho_otel * Math.PI * (A.dp_m / 2) ** 2 * _bw;
    A.Jroti = A.mr * (A.dp_m / 2) ** 2;
    A.mcurea = 4 * A.L_mij * b.mp;
    A.Jcurea = A.mcurea * (A.dp_m / 2) ** 2;
    A.Jtr_plus_Jc_i2 = (A.Jroti + A.Jcurea + V.Jc) / (A.i ** 2);
    A.mr2_i2_piesa = A.mr2_piesa / (A.i ** 2);
    A.mr2_i2_gol = A.mr2_gol / (A.i ** 2);
    // Each belt keeps its own end allowance.
    A.L2_end=S+A.L1_end;
    A.span=A.L1_end+A.L2_end;
    for(const model of Object.values(A.belt)){
      model.c_capat=model.csp*1e6*(1/A.L1_end+1/A.L2_end);
      model.fe_capat=Math.sqrt(model.c_capat/A.m_piesa)/(2*Math.PI);
    }
    A.c_capat=b.c_capat;
    A.fe_capat=b.fe_capat;
    A.bw = b.b / 1000;
    A.mp_belt = b.mp;
  }
  V.bw = V.axX.tip === 'CD' ? V.axX.bw : V.axY.bw;
  V.bw_Y = V.axY.bw;
  V.bw_X = V.axX.bw;
  V.mp_belt = V.axX.tip === 'CD' ? V.axX.mp_belt : V.axY.mp_belt;
  V.mp_belt_Y = V.axY.mp_belt;
  V.mp_belt_X = V.axX.mp_belt;
  if (V.axY.tip === 'CD') {
    V.alung_Y = V.Fmax_Y / (V.axY.belt[V.belt_Y].c_mid);
    V.alung_Y_mm = V.alung_Y * 1000;
  }
  if (V.axX.tip === 'CD') {
    V.alung_X = V.Fmax_X / (V.axX.belt[V.belt_X].c_mid);
    V.alung_X_mm = V.alung_X * 1000;
  }
  for (const A of [V.axY, V.axX]) {
    if (A.tip !== 'CD') continue;
    // steel wheel width follows the belt width (b = 32 mm for AT10-32, 75 mm for AT10-75)
    A.mr = CAT.constant.rho_otel * Math.PI * (A.dp_m / 2) ** 2 * A.bw;
    A.Jroti = A.mr * (A.dp_m / 2) ** 2;
    A.Jtr_plus_Jc_i2 = (A.Jroti + A.Jcurea + V.Jc) / (A.i ** 2);
    A.Jtrans = A.Jtr_plus_Jc_i2;
  }
  } // end belt block

  // ---------- §2.5 reduction to motor shaft ----------
  V.eps_Z = V.kinZ.a / V.rred_Z;
  V.eps_Y = V.kinY.a / V.axY.rred;
  V.eps_X = V.kinX.a / V.axX.rred;
  V.Omega_Z = 2 * Math.PI * V.ns / 60;
  V.Omega_Y = 2 * Math.PI * V.axY.nmot / 60;
  V.Omega_X = 2 * Math.PI * V.axX.nmot / 60;

  // Jext per axis (motor-independent part) — used for motor preselection
  // Jred at input is NOT divided by i² (catalog convention); screw axes have no reducer
  V.Jext_Z = V.Js + V.Jc + V.mr2_Z_piesa;                    // i=1 on Z
  V.Jext_Z_gol = V.Js + V.Jc + V.mr2_Z_gol;
  V.Jext_Y = V.axY.Jred_input + V.axY.Jtr_plus_Jc_i2 + V.axY.mr2_i2_piesa;
  V.Jext_Y_gol = V.axY.Jred_input + V.axY.Jtr_plus_Jc_i2 + V.axY.mr2_i2_gol;
  V.Jext_X = V.axX.Jred_input + V.axX.Jtr_plus_Jc_i2 + V.axX.mr2_i2_piesa;
  V.Jext_X_gol = V.axX.Jred_input + V.axX.Jtr_plus_Jc_i2 + V.axX.mr2_i2_gol;

  // ---------- §2.6 load diagrams depend on chosen motors → iterate like the document ----------
  // Z axis: phases (12 portions + 2 holds); MF = F·rred/η (motor drives, F>0) or F·rred·η (load drives, F<0)
  const eta_SB = V.surub.eta;
  const MF_Z = F => F > 0 ? F * V.rred_Z / eta_SB : F * V.rred_Z * eta_SB;
  const MF_H = (F, ax) => F > 0 ? F * ax.rred / ax.eta : F * ax.rred * ax.eta;

  function loadDiagrams(motZ, motY, motX) {
    const D = {};
    // --- Z ---
    const JrotZ = (motZ['Jr_1e-4'] + motZ['Jfr_1e-4']) * 1e-4;   // with brake disc
    const JtransZ = (V.Js + V.Jc);                              // i=1
    D.MJ_Z = (JrotZ + JtransZ) * V.eps_Z;
    const Zfaze = ['cob_gol_acc','cob_gol_mu','cob_gol_frn','rid_piesa_acc','rid_piesa_mu','rid_piesa_frn','cob_piesa_acc','cob_piesa_mu','cob_piesa_frn','rid_gol_acc','rid_gol_mu','rid_gol_frn'];
    D.Z = Zfaze.map(k => { const F = V.F_Z[k]; return { F, MF: MF_Z(F), MJ: k.endsWith('acc') ? +D.MJ_Z : (k.endsWith('frn') ? -D.MJ_Z : 0) }; });
    D.Z.forEach(r => r.M = r.MF + r.MJ);
    D.Mhold_p = MF_Z(V.FG_piesa);          // hold with piece (F>0 → /η)
    D.Mhold_g = MF_Z(V.FG_gol);
    D.Mhold_fara_cw = MF_Z(V.FG_fara_cw);
    // Mech over 14 phases
    const tZ = V.ti_Z;
    D.Mech_Z = Math.sqrt((D.Z.reduce((s, r) => s + r.M ** 2, 0) * tZ + V.thold_p * D.Mhold_p ** 2 + V.thold_g * D.Mhold_g ** 2) / V.Tc);
    D.Mmax_Z = Math.max(...D.Z.map(r => Math.abs(r.M)));
    D.Pvarf_Z = D.Mmax_Z * V.Omega_Z;
    // energies: motor phases M>0 (up with piece, up empty, positive portions of down)
    const Om2 = V.Omega_Z / 2;
    // only portions where the motor drives (M > 0) count toward the energy
    const E_rid = (m1, m2, m3) => Math.max(m1, 0) * Om2 * tZ + Math.max(m2, 0) * V.Omega_Z * tZ + Math.max(m3, 0) * Om2 * tZ;
    D.E_rid_piesa = E_rid(D.Z[3].M, D.Z[4].M, D.Z[5].M);
    D.E_rid_gol = E_rid(D.Z[9].M, D.Z[10].M, D.Z[11].M);
    D.E_cob_poz = D.Z.filter((r, i) => [0, 1, 2, 6, 7, 8].includes(i)).filter(r => r.M > 0)
      .reduce((s2, r) => s2 + r.M * (r.MJ !== 0 ? Om2 : V.Omega_Z) * tZ, 0);
    D.E_Z = D.E_rid_piesa + D.E_rid_gol + D.E_cob_poz;
    D.Pmed_Z = D.E_Z / V.Tc;

    // --- Y ---
    const JrotY = motY['Jr_1e-4'] * 1e-4;
    D.MJ_Y = (JrotY + V.axY.Jred_input + V.axY.Jtrans) * V.eps_Y;
    const Yfaze = ['dus_acc', 'dus_mu', 'dus_frn', 'int_acc', 'int_mu', 'int_frn'];
    D.Y = Yfaze.map(k => { const F = V.F_Y[k]; return { F, MF: MF_H(F, V.axY), MJ: k.endsWith('acc') ? +D.MJ_Y : (k.endsWith('frn') ? -D.MJ_Y : 0) }; });
    D.Y.forEach(r => r.M = r.MF + r.MJ);
    D.Mech_Y = Math.sqrt(D.Y.reduce((s2, r) => s2 + r.M ** 2, 0) * V.axY.ti / V.Tc);
    D.Mmax_Y = Math.max(...D.Y.map(r => Math.abs(r.M)));
    D.Pvarf_Y = D.Mmax_Y * V.Omega_Y;
    const E_port_Y = D.Y.filter(r => r.M > 0).reduce((s2, r) => s2 + r.M * (r.MJ !== 0 ? V.Omega_Y / 2 : V.Omega_Y) * V.axY.ti, 0);
    D.E_Y = E_port_Y;   // the 6 portions cover dus + întoarcere
    D.Pmed_Y = D.E_Y / V.Tc;

    // --- X ---
    const JrotX = motX['Jr_1e-4'] * 1e-4;
    D.MJ_X = (JrotX + V.axX.Jred_input + V.axX.Jtrans) * V.eps_X;
    D.X = Yfaze.map(k => { const F = V.F_X[k]; return { F, MF: MF_H(F, V.axX), MJ: k.endsWith('acc') ? +D.MJ_X : (k.endsWith('frn') ? -D.MJ_X : 0) }; });
    D.X.forEach(r => r.M = r.MF + r.MJ);
    D.Mech_X = Math.sqrt(D.X.reduce((s2, r) => s2 + r.M ** 2, 0) * V.axX.ti / V.Tc);
    D.Mmax_X = Math.max(...D.X.map(r => Math.abs(r.M)));
    D.Pvarf_X = D.Mmax_X * V.Omega_X;
    const E_port_X = D.X.filter(r => r.M > 0).reduce((s2, r) => s2 + r.M * (r.MJ !== 0 ? V.Omega_X / 2 : V.Omega_X) * V.axX.ti, 0);
    D.E_X = E_port_X;   // the 6 portions cover dus + întoarcere
    D.Pmed_X = D.E_X / V.Tc;

    // JS with the final motors (tabel 2.5)
    D.JS_Z = JrotZ + JtransZ + V.mr2_Z_piesa;
    D.JS_Z_gol = JrotZ + JtransZ + V.mr2_Z_gol;
    D.JS_Y = JrotY + V.axY.Jred_input + V.axY.Jtrans + V.axY.mr2_i2_piesa;
    D.JS_Y_gol = JrotY + V.axY.Jred_input + V.axY.Jtrans + V.axY.mr2_i2_gol;
    D.JS_X = JrotX + V.axX.Jred_input + V.axX.Jtrans + V.axX.mr2_i2_piesa;
    D.JS_X_gol = JrotX + V.axX.Jred_input + V.axX.Jtrans + V.axX.mr2_i2_gol;
    return D;
  }

  // motor selection: document rule — smallest motor passing all 5 checks; inertia ratio <=10 preferred
  const bySize = CAT.motoare_SM;
  // A1 gives 1.0 at 30 °C and 0.9 at 40 °C. Linear interpolation in between.
  const kamb = V.kamb = 1 - Math.min(10,Math.max(0,inp.Tamb-30)) / 100;
  const selectMotor = (Jext, Mech, Mmax, nmot, needsBrake, Mhold_req) => {
    const cands = [];
    for (const m of bySize) {
      const Jr = m['Jr_1e-4'] * 1e-4;
      const rap = Jext / Jr;
      const brake_ok = !needsBrake || (m.Mfr >= Mhold_req);
      const ok = Mech <= kamb * m.MN && 1.2 * Mmax <= m.Mmax && nmot <= m.nN && rap <= 10 && brake_ok;
      cands.push({ m, rap, ok, brake_ok });
    }
    return cands;
  };
  // eligible = passes heating/overload/speed (+brake) and inertia ratio <= 20
  const passAll = (c, Mech, Mmax, nmot) =>
    Mech <= kamb * c.m.MN && 1.2 * Mmax <= c.m.Mmax && nmot <= c.m.nN && c.brake_ok;
  const eligible = (cands, Mech, Mmax, nmot) =>
    cands.map((c, i) => ({ ...c, idx: i })).filter(c => passAll(c, Mech, Mmax, nmot) && c.rap <= 20);
  const pickMotor = (cands, Mech, Mmax, nmot) => {
    const ok = eligible(cands, Mech, Mmax, nmot);
    const first = ok[0];
    if (!first) return null;
    // step up through the list while ratio > 10, adopting the first with rap <= 10;
    // stop if the next motor fails a check
    let cur = first;
    while (cur.rap > 10) {
      const nextIdx = cur.idx + 1;
      const next = cands[nextIdx];
      if (!next || !passAll(next, Mech, Mmax, nmot)) break;
      cur = { ...next, idx: nextIdx };
    }
    return cur;
  };

  let motZ = bySize[3];
  for (let it = 0; it < 4; it++) {
    const Dz = loadDiagrams(motZ, bySize[4], bySize[4]);
    const c = selectMotor(V.Jext_Z, Dz.Mech_Z, Dz.Mmax_Z, V.ns, true, 1.5 * Dz.Mhold_p);
    const pick = pickMotor(c, Dz.Mech_Z, Dz.Mmax_Z, V.ns);
    if (!pick) break;
    if (pick.m.tip === motZ.tip) break;
    motZ = pick.m;
  }
  let motY = bySize[4], motX = bySize[4];
  for (let it = 0; it < 4; it++) {
    const Dy = loadDiagrams(motZ, motY, motX);
    const cy = selectMotor(V.Jext_Y, Dy.Mech_Y, Dy.Mmax_Y, V.axY.nmot, false, 0);
    const pickY = pickMotor(cy, Dy.Mech_Y, Dy.Mmax_Y, V.axY.nmot);
    if (pickY) motY = pickY.m;
    const Dx = loadDiagrams(motZ, motY, motX);
    const cx = selectMotor(V.Jext_X, Dx.Mech_X, Dx.Mmax_X, V.axX.nmot, false, 0);
    const pickX = pickMotor(cx, Dx.Mech_X, Dx.Mmax_X, V.axX.nmot);
    if (pickX) motX = pickX.m;
  }
  V.motZ = motZ; V.motY = motY; V.motX = motX;
  // cupla: un motor cu flanșă mare are arbore gros -> Jc = 0,6·10⁻⁴ (Îndrumar §2.6.1)
  for (const [A, mot] of [[V.axY, V.motY], [V.axX, V.motX]]) {
    if (mot.flansa < 130) continue;
    A.Jc = 0.6e-4;
    if (A.tip === 'CD') A.Jtr_plus_Jc_i2 = (A.Jroti + A.Jcurea + A.Jc) / (A.i ** 2);
    else if (A.tip === 'CR') A.Jtr_plus_Jc_i2 = (A.Jpinion + A.Jc) / (A.i ** 2);
    else if(A.tip==='SB') A.Jtr_plus_Jc_i2=A.Js+A.Jc;
    else continue;
    A.Jtrans = A.Jtr_plus_Jc_i2;
  }
  V.Jext_Y = V.axY.Jred_input + V.axY.Jtr_plus_Jc_i2 + V.axY.mr2_i2_piesa;
  V.Jext_Y_gol = V.axY.Jred_input + V.axY.Jtr_plus_Jc_i2 + V.axY.mr2_i2_gol;
  V.Jext_X = V.axX.Jred_input + V.axX.Jtr_plus_Jc_i2 + V.axX.mr2_i2_piesa;
  V.Jext_X_gol = V.axX.Jred_input + V.axX.Jtr_plus_Jc_i2 + V.axX.mr2_i2_gol;
  // allow per-variant motor overrides
  if (inp.motZ) V.motZ = CAT.motoare_SM.find(m => m.tip === inp.motZ);
  if (inp.motY) V.motY = CAT.motoare_SM.find(m => m.tip === inp.motY);
  if (inp.motX) V.motX = CAT.motoare_SM.find(m => m.tip === inp.motX);
  V.D = loadDiagrams(V.motZ, V.motY, V.motX);
  V.candZ = selectMotor(V.Jext_Z, V.D.Mech_Z, V.D.Mmax_Z, V.ns, true, 1.5 * V.D.Mhold_p);
  V.candY = selectMotor(V.Jext_Y, V.D.Mech_Y, V.D.Mmax_Y, V.axY.nmot, false, 0);
  V.candX = selectMotor(V.Jext_X, V.D.Mech_X, V.D.Mmax_X, V.axX.nmot, false, 0);

  // ---------- §3.4 power balance ----------
  V.Pinst = V.motZ.PN_kW + V.motY.PN_kW + V.motX.PN_kW;
  V.modul_retea_kW = Math.ceil(V.Pinst);                    // smallest integer-kW network module ≥ Pinst
  V.Pinst_W = V.Pinst * 1000;
  V.E_tot = V.D.E_Z + V.D.E_Y + V.D.E_X;
  V.Pmed_tot = V.E_tot / V.Tc;
  V.I_hold_Z = V.D.Mhold_p / V.motZ.kM;
  V.pct_I_hold = 100 * V.I_hold_Z / V.motZ.IN;
  V.rap_Pinst_Pmed = V.Pinst_W / V.Pmed_tot;
  V.pct_Mech_Z = 100 * V.D.Mech_Z / V.motZ.MN;
  V.pct_Mech_Y = 100 * V.D.Mech_Y / V.motY.MN;
  V.pct_Mech_X = 100 * V.D.Mech_X / V.motX.MN;

  // ---------- §4.2 servoconverters ----------
  V.faze = inp.U_retea === 230 ? 1 : 3;                       // supply phases
  V.alim_cat = V.faze === 3 ? '3×400 V' : '1×230 V';          // catalog family key
  V.alim_txt = V.faze === 3 ? '3 × 400 V' : '1 × 230 V';      // display text
  const conv = (Mech, Mmax, kM) => ({ Iech: Mech / kM, Iv: Mmax / kM, Iv12: 1.2 * Mmax / kM });
  V.convZ = conv(V.D.Mech_Z, V.D.Mmax_Z, V.motZ.kM);
  V.convY = conv(V.D.Mech_Y, V.D.Mmax_Y, V.motY.kM);
  V.convX = conv(V.D.Mech_X, V.D.Mmax_X, V.motX.kM);
  // per-axis selection (Îndrumar, pasul 4.2): each axis gets the smallest SC of the
  // variant's supply family with Iech <= IN, 1.2 Iv <= Imax and Pmotor >= PN
  const pickConv = (cv, mot) => CAT.servoconvertoare_SC.find(c => c.alim === V.alim_cat &&
    cv.Iech <= c.IN && cv.Iv12 <= c.Imax && mot.PN_kW <= c.Pmotor_max_kW);
  V.conv_ales_Z = pickConv(V.convZ, V.motZ);
  V.conv_ales_Y = pickConv(V.convY, V.motY);
  V.conv_ales_X = pickConv(V.convX, V.motX);
  // legacy single converter (largest of the three) — network-module / braking sizing
  V.conv_ales = [V.conv_ales_Z, V.conv_ales_Y, V.conv_ales_X].reduce((a, b) => b.IN > a.IN ? b : a);
  V.kM_Imax_Y = V.motY.kM * V.conv_ales_Y.Imax;
  V.kM_Imax_X = V.motX.kM * V.conv_ales_X.Imax;
  V.kM_Imax_Z = V.motZ.kM * V.conv_ales_Z.Imax;
  V.pct_conv_X = 100 * V.convX.Iech / V.conv_ales_X.IN;

  // ---------- §4.3 braking resistor ----------
  V.Egen_Z_piesa = V.FG_piesa * inp.hZ + 0.5 * V.mSZ_piesa * V.kinZ.vmax ** 2;
  V.Egen_Z_gol = V.FG_gol * inp.hZ + 0.5 * V.mSZ_gol * V.kinZ.vmax ** 2;
  V.Egen_Z_tot = V.Egen_Z_piesa + V.Egen_Z_gol;
  V.Pgen_max_Z = V.FG_piesa * V.kinZ.vmax;
  V.Ekin_X = 0.5 * V.mSX_piesa * V.kinX.vmax ** 2;
  V.Ekin_Y = 0.5 * V.mSY_piesa * V.kinY.vmax ** 2;
  V.Ebr_tot = V.Egen_Z_tot + 2 * V.Ekin_X + 2 * V.Ekin_Y;
  V.Pbr_med = V.Ebr_tot / V.Tc;
  V.Pbr_X = Math.max(0,V.FdinX_piesa - V.FfX_piesa) * V.kinX.vmax;   // X braking peak
  // governing resistor limit: the largest braking power
  V.Pbr_Y = Math.max(0, V.FdinY_piesa - V.FfY_piesa) * V.kinY.vmax;
  V.Pgen_guv = Math.max(V.Pgen_max_Z, V.Pbr_X, V.Pbr_Y);
  V.R_max = V.conv_ales.Udc ** 2 / V.Pgen_guv;
  V.ax_guv = V.Pgen_guv === V.Pgen_max_Z ? 'Z' : V.Pgen_guv === V.Pbr_X ? 'X' : 'Y';

  // ---------- §4.4 encoders ----------
  V.ds_rez_cerut = inp.ds / 5;                               // mm
  V.dsr_Z = V.surub.P / 1048576;                             // mm
  if (V.axY.tip === 'SB') {
    V.dsr_Y = V.axY.P / 1048576;                             // mm per motor rev (screw, i = 1)
    V.depl_rot_Y = V.axY.P;                                  // mm/rot
  } else {
    V.dsr_Y = Math.PI * V.axY.dp / V.axY.i / 1048576;
    V.depl_rot_Y = Math.PI * V.axY.dp / V.axY.i;             // mm/rot
  }
  if (V.axX.tip === 'CR') {
    V.dsr_X = V.axX.depl_rot / 1048576;                      // mm (pinion per motor rev)
    V.depl_rot_X = V.axX.depl_rot;                           // mm/rot
  } else {
    V.dsr_X = Math.PI * V.axX.dp / V.axX.i / 1048576;
    V.depl_rot_X = Math.PI * V.axX.dp / V.axX.i;             // mm/rot
  }
  V.dsr_XY = Math.max(V.dsr_Y, V.dsr_X);                     // mm — worst case (larger travel per rev)
  V.depl_rot_XY = Math.max(V.depl_rot_Y, V.depl_rot_X);      // mm/rot
  if (V.axY.tip === 'CD' && V.axX.tip === 'CD') {            // belt stretch (belt variants only)
    V.alung_X = V.Fmax_X / (V.axX.belt[V.belt_ales].c_mid);  // m, with the chosen belt
    V.alung_Y = V.Fmax_Y / (V.axY.belt[V.axY.belt_ales].c_mid);
    V.alung_X_mm = V.alung_X * 1000;
    V.alung_Y_mm = V.alung_Y * 1000;
  }

  // ---------- §4.5 supply ----------
  V.S_aparent = V.Pinst_W / (0.85 * 0.9) * 0.7;
  // single phase (1×230 V): I = S/U; three phase (3×400 V): I = S/(√3·U)
  V.I_linie = V.S_aparent / ((V.faze === 3 ? Math.sqrt(3) : 1) * inp.U_retea);
  V.breaker_poles = V.faze === 3 ? '3P' : '1P';
  V.breaker_A = V.I_linie <= 14.5 ? 16 : V.I_linie <= 18.4 ? 20 : 25;

  // ---------- §5.1 synchronized Y ----------
  V.vmax_Y_sync = 3 * inp.SY / (2 * inp.tX);
  V.a_Y_sync = 9 * inp.SY / (2 * inp.tX ** 2);
  V.rap_Fdin_Y = V.kinY.a / V.a_Y_sync;

  // ---------- §5.4 braking distances ----------
  V.sfr_Z = V.kinZ.vmax ** 2 / (2 * V.kinZ.a);
  V.sfr_Y = V.kinY.vmax ** 2 / (2 * V.kinY.a);
  V.sfr_X = V.kinX.vmax ** 2 / (2 * V.kinX.a);
  V.aqs_X = (V.motX.kM * V.conv_ales_X.Imax) * V.axX.rred / V.D.JS_X;
  V.a_current_X = V.aqs_X;
  V.Mstop_X = Math.min(V.kM_Imax_X, V.motX.Mmax, V.motX.Imax*V.motX.kM, 1.5*V.D.Mmax_X, 30/(V.axX.i*V.axX.eta_red));
  V.aqs_X = Math.min(inp.aadm,V.Mstop_X*V.axX.rred/V.D.JS_X);
  V.sfr_qs_X = V.kinX.vmax ** 2 / (2 * V.aqs_X);
  V.marja_X = V.sfr_qs_X + 0.03;
  V.endAllowanceX = Math.ceil(V.marja_X*100)/100;
  V.rap_aqs_a_X = V.aqs_X / V.kinX.a;
  V.aqs_Y = (V.motY.kM * V.conv_ales_Y.Imax) * V.axY.rred / V.D.JS_Y;
  V.aqs_Y = Math.min(inp.aadm,V.aqs_Y,1.5*V.D.Mmax_Y*V.axY.rred/V.D.JS_Y);
  V.sfr_qs_Y = V.kinY.vmax ** 2 / (2 * V.aqs_Y);
  if(V.axX.tip==='CR' && V.axY.tip==='CD'){
    const next={...layout}, stops={}, y=V.axY, belt=y.belt[y.belt_ales];
    const speed=Math.hypot(V.kinX.vmax,V.kinY.vmax);
    const reducer=CAT.reductoare_RP.find(row=>row.tip==='RP-060');
    for(const a of 'XYZ'){
      const vertical=a==='Z',axis=V['ax'+a],m=V['mot'+a],k=V['kin'+a];
      const r=vertical?V.rred_Z:axis.rred,J=V.D['JS_'+a];
      const load=vertical?Math.max(Math.abs(V.D.Mhold_p),Math.abs(V.D.Mhold_g)):0;
      const cap=vertical?inp.aadm:inp.aadm*k.vmax/speed;
      const limit=Math.min(m.Mmax,m.kM*m.Imax,m.kM*V['conv_ales_'+a].Imax,
        vertical?Math.min(V.Fk_adm,V.C0a_adm)*r/V.surub.eta:
        Math.min(1.5*V.D['Mmax_'+a],reducer.Mmax/(axis.i*axis.eta_red)));
      const acc=Math.min(cap,(limit-load)*r/J);
      if(!(acc>0)) throw Error('Cuplu insuficient pentru oprire pe '+a);
      const distance=k.vmax**2/(2*acc),need=distance+.03,key=a.toLowerCase();
      const space=Math.max(layout[key],Math.ceil(need*100-1e-9)/100);
      next[key]=space;
      stops[a]={cap,limit,acc,distance,need,space,torque:load+J*acc/r,time:k.vmax/acc};
      V['aqs_'+a]=acc;V['sfr_qs_'+a]=distance;
    }
    if(['x','y','z'].some(a=>layout[a]<next[a])){
      if(layout.pass>=8)throw Error('Geometria CP/CD nu converge');
      return compute(inp,{...next,pass:layout.pass+1});
    }
    V.Mstop_X=stops.X.limit; V.marja_X=stops.X.need; V.endAllowanceX=stops.X.space;
    V.rap_aqs_a_X=stops.X.acc/V.kinX.a;
    const stretch=V.Fmax_Y/belt.c_mid*1000;
    const reduced=y.ds_joc_std+stretch>inp.ds;
    const play=reduced?y.ds_joc_R:y.ds_joc_std;
    const fe=belt.fe_mid;
    V.mixedStudy={stops,stretch,play,reduced,total:stretch+play,scale:inp.ds/5,
      // Adopt a 10% positioning reserve in the mixed layout (project choice).
      reserveFraction:.10, linear:stretch+play>.90*inp.ds,fe,low:fe/5,high:fe/3,settle:.05,
      loop:2*y.span+Math.PI*y.dp_m,rack:inp.SX+2*stops.X.space,
      xy:Math.hypot(stops.X.acc,stops.Y.acc)};
  }
  if(V.axX.tip==='CD' && V.axY.tip==='SB'){
    const x=V.axX, fe=x.belt[x.belt_ales].fe_mid;
    const stops={}, next={...layout};
    // Reserve at least Y's speed-proportional share; transfer unused X capacity to Y.
    const proportional=inp.aadm*V.kinX.vmax/Math.hypot(V.kinX.vmax,V.kinY.vmax);
    // Keep enough Y braking capacity for a screw that still passes 0.8 ncr.
    const maxSpan=Math.max(0,...V.axY.candidates.filter(c=>c.ns_ok&&c.d0n_ok)
      .map(c=>Math.sqrt(.8*fn_i_r*c.sc.dr*1e7/c.ns)/1000));
    const maxY=Math.floor((maxSpan-inp.SY-.10)*50+1e-8)/100;
    const minY=maxY>.03?V.kinY.vmax**2/(2*(maxY-.03)):Infinity;
    const shareX=minY<inp.aadm?Math.min(proportional,Math.sqrt(inp.aadm**2-minY**2)):proportional;
    const reducer=CAT.reductoare_RP.find(row=>row.tip==='RP-060');
    for(const a of ['X','Y','Z']){
      const m=V['mot'+a], conv=V['conv_ales_'+a], k=V['kin'+a], J=V.D['JS_'+a];
      const base=a==='Z'?V:V.axY, screw=base.surub;
      const r=a==='Z'?V.rred_Z:V['ax'+a].rred;
      const load=a==='Z'?Math.max(Math.abs(V.D.Mhold_p),Math.abs(V.D.Mhold_g)):0;
      const electric=m.kM*conv.Imax;
      const limit=a==='X'?V.Mstop_X:Math.min(electric,m.Mmax,m.kM*m.Imax);
      const force=a==='X'?null:limit*screw.eta/r;
      const axial=a==='X'?null:Math.min(base.C0a_adm,base.Fk_adm);
      const cap=a==='X'?shareX:a==='Y'?Math.sqrt(Math.max(0,inp.aadm**2-stops.X.acc**2)):inp.aadm;
      const acc=Math.min(cap,(limit-load)*r/J);
      if(!(acc>0))throw Error('Cuplu de oprire insuficient pe '+a);
      const torque=J*acc/r+load, distance=k.vmax**2/(2*acc),need=distance+.03;
      const key=a.toLowerCase();
      next[key]=Math.max(layout[key],Math.ceil(need*100-1e-9)/100);
      stops[a]={cap,limit,load,r,J,force,axial,electric,acc,torque,current:torque/m.kM,distance,need,space:next[key],time:k.vmax/acc};
      V['aqs_'+a]=acc;V['sfr_qs_'+a]=distance;
    }
    if(['x','y','z'].some(a=>next[a]>layout[a])){
      if(layout.pass>=8) throw Error('Geometria nu converge');
      return compute(inp,{...next,pass:layout.pass+1});
    }
    const play=x.ds_joc_std>inp.ds?x.ds_joc_R:x.ds_joc_std;
    const settle=.05, duration=V.Tc+2*settle;
    V.marja_X=stops.X.need;
    V.endAllowanceX=stops.X.space;
    V.rap_aqs_a_X=stops.X.acc/V.kinX.a;
    const minTimes={};
    for(const a of ['X','Y']){
      const axis=V['ax'+a], speed=V['mot'+a].nN;
      const limit=a==='Y'?Math.min(speed,V.n_lim,axis.ncr_adm,CAT.constant.limita_d0n/axis.surub.d0):speed;
      minTimes[a]={limit,t:Math.max(V['kin'+a].tmin,45*inp["S"+a]/(Math.PI*axis.rred*limit))};
    }
    V.beltStudy={minTimes,shareX,proportional,maxY,reducer,rho:CAT.constant.rho_otel,stopXY:Math.hypot(stops.X.acc,stops.Y.acc),fe,low:fe/5,high:fe/3,stops,scale:inp.ds/5,play,
      total:play+V.Fmax_X/x.belt[x.belt_ales].c_mid*1000,
      settle,duration,rate:3600/duration,loop:2*x.span+Math.PI*x.dp_m,
      reduced:x.ds_joc_std>inp.ds};
  }
  V.SLS_n_Z = 60 * 0.25 / (V.surub.P / 1000);
  // SLS speeds (v = 0,25 m/s) per transmission
  if (V.axY.tip === 'SB') {
    V.SLS_nr = 60 * 0.25 / (V.axY.P / 1000);                 // screw rpm = motor rpm (i = 1)
    V.SLS_nmot = V.SLS_nr;
  } else {
    V.SLS_nr = 60 * 0.25 / (Math.PI * V.axY.dp_m);
    V.SLS_nmot = V.SLS_nr * V.axY.i;
  }
  if (V.axX.tip === 'CR') {
    V.SLS_nr_X = V.axX.nr_sls;
    V.SLS_nmot_X = V.axX.nr_sls * V.axX.i;
  } else {
    V.SLS_nr_X = 60 * 0.25 / (Math.PI * V.axX.dp_m);   // turația roții X la vSLS
    V.SLS_nmot_X = V.SLS_nr_X * V.axX.i;
  }

  // ---------- §6 protections ----------
  V.lim_Z = 1.5 * V.D.Mmax_Z;
  V.lim_Y = 1.5 * V.D.Mmax_Y;
  V.lim_X = 1.5 * V.D.Mmax_X;
  V.Mout_lim_X = V.lim_X * V.axX.i * V.axX.eta_red;
  V.Mout_lim_Y = V.lim_Y * V.axY.i * (V.axY.eta_red || 0.94);
  V.test_fruna = 1.3 * V.D.Mhold_p;
  V.rezerva_fruna = V.motZ.Mfr / V.D.Mhold_p;
  V.rap_kMImax_Mmax_X = V.kM_Imax_X / V.D.Mmax_X;
  V.rap_kMImax_Mmax_Y = V.kM_Imax_Y / V.D.Mmax_Y;

  // ---------- hypothetical: no counterweight (§2.2, §2.6, §3.1, concluzii) ----------
  // mΣZ without cw: gol = mmort, piesa = mmort + mp
  V.mSZ_gol_fara = V.mmort;
  V.mSZ_piesa_fara = V.mmort + inp.mp;
  V.FdinZ_gol_fara = V.mSZ_gol_fara * V.kinZ.a;
  V.FdinZ_piesa_fara = V.mSZ_piesa_fara * V.kinZ.a;
  const phZf = (s, FG, Fdin, acc) => s * FG + inp.F0Z + (acc ? Fdin : -Fdin);
  // without cw: FG_gol_fara = mmort·g (empty), FG_piesa_fara = (mmort+mp)·g = FG_fara_cw (loaded)
  V.FG_gol_fara = V.mmort * g;
  const FGg = V.FG_gol_fara, FGp = V.FG_fara_cw;
  const F_fara = {
    cob_gol_acc: phZf(-1, FGg, V.FdinZ_gol_fara, true), cob_gol_mu: -FGg + inp.F0Z, cob_gol_frn: phZf(-1, FGg, V.FdinZ_gol_fara, false),
    rid_piesa_acc: phZf(+1, FGp, V.FdinZ_piesa_fara, true), rid_piesa_mu: FGp + inp.F0Z, rid_piesa_frn: phZf(+1, FGp, V.FdinZ_piesa_fara, false),
    cob_piesa_acc: phZf(-1, FGp, V.FdinZ_piesa_fara, true), cob_piesa_mu: -FGp + inp.F0Z, cob_piesa_frn: phZf(-1, FGp, V.FdinZ_piesa_fara, false),
    rid_gol_acc: phZf(+1, FGg, V.FdinZ_gol_fara, true), rid_gol_mu: FGg + inp.F0Z, rid_gol_frn: phZf(+1, FGg, V.FdinZ_gol_fara, false),
  };
  const MfZ = F => F > 0 ? F * V.rred_Z / eta_SB : F * V.rred_Z * eta_SB;
  const JrotZ_f = (V.motZ['Jr_1e-4'] + V.motZ['Jfr_1e-4']) * 1e-4;
  const MJ_f = (JrotZ_f + V.Js + V.Jc) * V.eps_Z;
  const Zkeys = ['cob_gol_acc','cob_gol_mu','cob_gol_frn','rid_piesa_acc','rid_piesa_mu','rid_piesa_frn','cob_piesa_acc','cob_piesa_mu','cob_piesa_frn','rid_gol_acc','rid_gol_mu','rid_gol_frn'];
  const M_fara = Zkeys.map(k => {
    const F = F_fara[k];
    const MF = MfZ(F);
    const MJ = k.endsWith('acc') ? MJ_f : (k.endsWith('frn') ? -MJ_f : 0);
    return MF + MJ;
  });
  const Mhold_fara_p = MfZ(FGp);          // hold loaded (motor holds → /η)
  const Mhold_fara_g = MfZ(FGg);
  V.Mhold_fara = Mhold_fara_p;
  V.Mech_fara = Math.sqrt((M_fara.reduce((s, m) => s + m * m, 0) * V.ti_Z + V.thold_p * Mhold_fara_p ** 2 + V.thold_g * Mhold_fara_g ** 2) / V.Tc);
  V.Mmax_fara = Math.max(...M_fara.map(Math.abs));
  V.red_Mhold_pct = 100 * (Mhold_fara_p - V.D.Mhold_p) / Mhold_fara_p;
  V.red_Mech_pct = 100 * (V.Mech_fara - V.D.Mech_Z) / V.Mech_fara;
  // Jext without cw (loaded), for the "would SM-06-040 pass?" argument
  V.Jext_Z_fara = V.Js + V.Jc + V.mSZ_piesa_fara * V.rred_Z ** 2;
  V.rap_Z_fara_040 = V.Jext_Z_fara / 0.28e-4;
  V.E_cin_X_62 = V.Ekin_X; // §6.2 uses the same kinetic energy

  // ---------- misc ratios for prose ----------
  // §2.6 terms under the Mech radical (movements vs holds)
  V.Mch_terms = {
    misc: V.ti_Z * V.D.Z.reduce((s, r) => s + r.M ** 2, 0),
    hold_p: V.thold_p * V.D.Mhold_p ** 2,
    hold_g: V.thold_g * V.D.Mhold_g ** 2,
  };
  V.Mch_terms.pct_holds = 100 * (V.Mch_terms.hold_p + V.Mch_terms.hold_g) /
    (V.Mch_terms.misc + V.Mch_terms.hold_p + V.Mch_terms.hold_g);
  // §2.5 inertia share and ratios
  V.pct_mr2_Jext_X = 100 * V.axX.mr2_i2_piesa / V.Jext_X;
  V.rap_JX_JZ = V.Jext_X / V.Jext_Z;
  V.rap_mX_mZ = V.mSX_piesa / V.mSZ_piesa;
  // §4.1 stepper argument
  V.rap_red_pas = V.axX.nmot / 600;
  V.Jref_pas_e4 = V.Jext_X * (V.axX.nmot / 600) ** 2 / 1e-4;
  // §3.3 alternative: z=40, i=16 (belt variants) / pinion m4 z20 (rack variants)
  if (V.axX.tip === 'CD') {
    const dp40 = 40 * 10 / Math.PI / 1000;
    const mr40 = CAT.constant.rho_otel * Math.PI * (dp40 / 2) ** 2 * V.bw;
    const Jroti40 = mr40 * (dp40 / 2) ** 2;
    const belt40 = (vmax, S, mPiesa, mGol) => {
      const Jcurea40 = (2 * (S + 0.3) * V.mp_belt) * (dp40 / 2) ** 2;
      const Jtri2 = (Jroti40 + Jcurea40 + V.Jc) / 256;
      return {
        nr: 60 * vmax / (Math.PI * dp40),
        Jext: 0.08e-4 + Jtri2 + mPiesa * (dp40 / 2) ** 2 / 256,
        Jext_gol: 0.08e-4 + Jtri2 + mGol * (dp40 / 2) ** 2 / 256,
        Mout_peak: V.Fmax_X * (dp40 / 2) / CAT.constant.eta_curea,
      };
    };
    const bX40 = belt40(V.kinX.vmax, inp.SX, V.mSX_piesa, V.mSX_gol);
    const bY40 = belt40(V.kinY.vmax, inp.SY, V.mSY_piesa, V.mSY_gol);
    V.alt_z40 = {
      dp_mm: dp40 * 1000,
      rred_mm: dp40 / 2 / 16 * 1000,
      X: { nr: bX40.nr, nmot16: bX40.nr * 16, ok: bX40.nr * 16 <= V.n_lim, Jext_e4: bX40.Jext / 1e-4, rap: bX40.Jext / (V.motX['Jr_1e-4'] * 1e-4), Mout_peak: bX40.Mout_peak, Mout12: 1.2 * bX40.Mout_peak },
      Y: { nr: bY40.nr, nmot16: bY40.nr * 16, ok: bY40.nr * 16 <= V.n_lim },
    };
  } else {
    // rack alternative: the next pinion up, m4 z20 (dp = 80 mm, Ft,adm = 9500 N)
    const c80 = V.axX.candidates.find(c => c.z === 20 && c.mmod === 'm4');
    if (c80) {
      const mr80 = CAT.constant.rho_otel * Math.PI * (c80.dp_m / 2) ** 2 * V.axX.b_pinion;
      const Jpin80 = 0.5 * mr80 * (c80.dp_m / 2) ** 2;
      const Jext80 = V.axX.Jred_input + (Jpin80 + V.axX.Jc) / (c80.i ** 2) + V.mSX_piesa * (c80.dp_m / 2) ** 2 / (c80.i ** 2);
      V.alt_m4z20 = {
        tip: c80.tip, dp_mm: c80.dp_mm, i: c80.i, nr: c80.nr, nmot: c80.nmot,
        rred_mm: c80.rred * 1000, Ft_adm: c80.Ft_adm,
        Mout_peak: V.Fmax_X * (c80.dp_m / 2) / eta_cr, Mout12: 1.2 * V.Fmax_X * (c80.dp_m / 2) / eta_cr,
        Jext_e4: Jext80 / 1e-4, rap: Jext80 / (V.motX['Jr_1e-4'] * 1e-4),
      };
    }
  }

  // Scenario required by the guide: cycle time reduced by 30%
  V.Tc_whatif = V.Tc * 0.70;
  // X time needed for that cycle: 4tZ + 2tX + 2tp = Tc_whatif
  V.tX_whatif = (V.Tc_whatif - 4 * inp.tZ - 2 * inp.tp) / 2;
  V.a_whatif = 9 * inp.SX / (2 * V.tX_whatif ** 2);
  // feasible: smallest tX with a <= aadm (with margin), e.g. round up from tmin
  V.tX_fez = Math.ceil(V.kinX.tmin * 2) / 2;   // round up to a "nice" half-second
  V.a_fez = 9 * inp.SX / (2 * V.tX_fez ** 2);
  V.Tc_fez = 4 * inp.tZ + 2 * Math.max(inp.tY,V.tX_fez) + 2 * inp.tp;
  V.N_fez = 3600 / V.Tc_fez;
  V.pct_N_fez = 100 * (V.N_fez - V.N_cicluri) / V.N_cicluri;
  V.F_fez = V.mSX_piesa * V.a_fez + V.FfX_piesa;
  V.M_fez = V.F_fez * V.axX.rred / V.axX.eta + V.D.MJ_X * (V.a_fez / V.kinX.a);
  if (V.axX.tip==='CR' && V.axY.tip==='SB') {
    V.portal=require('./portal_design').design(V,CAT);
    V.endAllowanceX=V.portal.stop.X.allowance;
    V.marja_X=V.portal.stop.X.margin;
    V.Mstop_X=V.portal.stop.X.torque;
    for(const a of 'XYZ'){
      V['aqs_'+a]=V.portal.stop[a].acc;
      V['sfr_qs_'+a]=V.portal.stop[a].distance;
    }
    V.rap_aqs_a_X=V.aqs_X/V.kinX.a;
  }
  return V;
}

module.exports = { compute, getInputs, fmt, r0, r1, r2, r3 };

if (require.main === module) {
  const v = parseInt(process.argv[2] || '20');
  const V = compute(getInputs(v));
  console.log(`===== VARIANTA ${v} =====`);
  console.log('Tc =', fmt(V.Tc, 1), 's;  N =', fmt(V.N_cicluri, 0), 'cicluri/h;  thold =', fmt(V.thold_p, 1), 's');
  for (const [k, S, t] of [['Z', V.inp.hZ, V.inp.tZ], ['Y', V.inp.SY, V.inp.tY], ['X', V.inp.SX, V.inp.tX]]) {
    const q = V['kin' + k];
    console.log(`axa ${k}: S=${S} t=${t} ta=${fmt(q.ta, 3)} vmax=${fmt(q.vmax, 3)} a=${fmt(q.a, 3)} tmin=${fmt(q.tmin, 2)}`);
  }
  console.log('a_rez X-Y =', fmt(V.a_rez, 2));
  console.log('mmort =', fmt(V.mmort, 0), '; mcw =', fmt(V.mcw, 1));
  console.log('mΣ Z gol/piesa =', fmt(V.mSZ_gol, 1), '/', fmt(V.mSZ_piesa, 1));
  console.log('mΣ Y gol/piesa =', fmt(V.mSY_gol, 1), '/', fmt(V.mSY_piesa, 1));
  console.log('mΣ X gol/piesa =', fmt(V.mSX_gol, 1), '/', fmt(V.mSX_piesa, 1));
  console.log('FG piesa/gol/fără cw =', fmt(V.FG_piesa, 1), '/', fmt(V.FG_gol, 1), '/', fmt(V.FG_fara_cw, 1));
  console.log('Ff Y gol/piesa =', fmt(V.FfY_gol, 1), '/', fmt(V.FfY_piesa, 1));
  console.log('Ff X gol/piesa =', fmt(V.FfX_gol, 1), '/', fmt(V.FfX_piesa, 1));
  console.log('Fdin Z g/p =', fmt(V.FdinZ_gol, 1), '/', fmt(V.FdinZ_piesa, 1),
    '; Y g/p =', fmt(V.FdinY_gol, 1), '/', fmt(V.FdinY_piesa, 1),
    '; X g/p =', fmt(V.FdinX_gol, 1), '/', fmt(V.FdinX_piesa, 1));
  console.log('Fmax Z/Y/X =', fmt(V.Fmax_Z, 1), '/', fmt(V.Fmax_Y, 1), '/', fmt(V.Fmax_X, 1));
}
function plotData(V) {
  const {tX,tY,tZ,tp}=V.inp, D=V.D;
  const axes={};
  for(const a of 'ZYX') axes[a]={
    motor:V['mot'+a].tip, transmission:a==='Z'?'SB':V['ax'+a].tip,
    nominal:V['mot'+a].MN, rms:D['Mech_'+a], peak:D['Mmax_'+a],
    times:[0], torque:[]
  };
  const blocks=[];
  function point(a,end,value){
    const row=axes[a], start=row.times.at(-1);
    if(end<start-1e-10 || !Number.isFinite(end+value)) throw Error('Invalid phase '+a);
    if(end>start+1e-10){ row.times.push(end); row.torque.push(value); }
  }
  function move(a,start,duration,index,label){
    blocks.push([a,start,duration,label]);
    const step=a==='Z'?V.ti_Z:V['ax'+a].ti;
    for(let j=0;j<3;j++) point(a,start+(j===2?duration:(j+1)*step),D[a][3*index+j].M);
  }
  let now=0;
  for(let leg=0;leg<2;leg++){
    const down=leg?'cu piesă':'gol',up=leg?'gol':'cu piesă';
    move('Z',now,tZ,2*leg,'coborâre\n('+down+')');
    now+=tZ;
    blocks.push(['P',now,tp,leg?'eliberare':'prindere']);
    now+=tp;
    point('Z',now,leg?D.Mhold_p:D.Mhold_g);
    move('Z',now,tZ,2*leg+1,'ridicare\n('+up+')');
    now+=tZ;
    const end=leg?V.Tc:now+Math.max(tX,tY);
    for(const a of 'YX'){
      point(a,now,0);
      move(a,now,V.inp['t'+a],leg,(leg?'întoarcere ':'deplasare ')+a+'\n('+up+')');
      point(a,end,0);
    }
    point('Z',end,leg?D.Mhold_g:D.Mhold_p);
    now=end;
  }
  for(const [a,r] of Object.entries(axes)){
    const meanSquare=r.torque.reduce((sum,m,i)=>sum+m*m*(r.times[i+1]-r.times[i]),0)/V.Tc;
    if(!Number.isFinite(r.nominal+r.rms+r.peak+meanSquare) ||
       Math.abs(meanSquare-r.rms**2)>1e-8 ||
       Math.abs(Math.max(...r.torque.map(Math.abs))-r.peak)>1e-8 ||
       Math.abs(r.times.at(-1)-V.Tc)>1e-9) throw Error('Inconsistent load diagram: '+a);
  }
  return {axes,blocks,Tc:V.Tc,cycles:V.N_cicluri};
}
module.exports.plotData=plotData;
