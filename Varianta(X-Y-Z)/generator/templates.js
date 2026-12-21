// templates.js — regenerates every OMML math text (flattened) from computed values.
// Each entry: id -> (V) => string. Validated against the variant-20 document.
const TH = '\u2009';   // thin space — thousands separator in the document
const NB = '\u00A0';   // no-break space — separator before units / inside math

// fixed decimals, Romanian comma
const f = (x, d) => Number(x).toFixed(d).replace('.', ',');
// natural: up to d decimals, trailing zeros trimmed ("2" not "2,0"; "0,4"; "13")
const fN = (x, d = 2) => {
  let s = Number(x).toFixed(d).replace('.', ',');
  if (s.includes(',')) s = s.replace(/0+$/, '').replace(/,$/, '');
  return s;
};
// integer with thin-space grouping (only for >= 5 digits, as in the document)
const fi = (x) => {
  let s = Math.round(x).toString();
  if (s.startsWith('-')) return '-' + fi(-x);
  if (s.length >= 5) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, TH);
  return s;
};
// mantissa·10^exp flattened like the document ("${f(V.rred_Z*1000,3)}·10-3")
const m10 = (x, d, exp) => `${f(x / Math.pow(10, exp), d)}·10${exp}`;
// post-process: unit separator -> NBSP; symbol spaces -> thin space; suffixes kept as in doc
const UNITS = ['m/s2', 'm/s', 'N·m', 'N/m', 'kg·m2', 'rot/min', 'rad/s2', 'cicluri/h', 'kW', 'kVA', 'rotații', 'arcmin', 'mm·rot/min', 'rad/s', 'kg', 'mm', 'Hz', 'W', 'J', 'A', 'V', 'N', 'm', 's', 'h', 'Ω', 'ori'];
const pp = (s) => {
  let suffix = '';
  let m = s.match(/ \(în gol\)$/);
  if (m) { suffix = '\u00A0(în gol)'; s = s.slice(0, -suffix.length); }
  else if ((m = s.match(/ \((X|Y)\)$/))) { suffix = NB + '(' + m[1] + ')'; s = s.slice(0, -m[0].length); }
  for (const u of UNITS) if (s.endsWith(' ' + u)) { s = s.slice(0, -u.length - 1) + NB + u; break; }
  s = s.replace(/ N·m(?=≤)/g, NB + 'N·m');
  return s.replace(/ /g, TH) + suffix;
};

function build(V) {
  const inp = V.inp;
  const D = V.D;
  const Y = V.axY, X = V.axX;
  const kZ = V.kinZ, kY = V.kinY, kX = V.kinX;
  const mZ = V.motZ, mY = V.motY, mX = V.motX;
  const t = {};
  const T = (id, fn) => { t[id] = () => pp(fn()); };

  // ---------- §1.2 ----------
  T(40, () => `Tc=4tZ+2maxtX,tY+2tp=4·${fN(inp.tZ)}+2max${fN(inp.tX)};${fN(inp.tY)}+2·${fN(inp.tp)}=${fN(V.Tc,4)} s`);
  T(44, () => `N=3600Tc=3600${fN(V.Tc,4)}=${fi(V.N_cicluri)} cicluri/h`);
  T(48, () => `thold,p=maxtX,tY+tp=${fN(Math.max(inp.tX,inp.tY))}+${fN(inp.tp)}=${fN(V.thold_p,4)} s`);
  T(51, () => `thold,g=maxtX,tY+tp=${fN(Math.max(inp.tX,inp.tY))}+${fN(inp.tp)}=${fN(V.thold_g,4)} s`);

  // ---------- §1.4 kinematics ----------
  const kin = (ids, k, S, tA, adm) => {
    T(ids.ta, () => `ta=t3=${fN(tA)}3=${f(k.ta,3)} s`);
    T(ids.v, () => `v_{max} = {3S/2t} = {3·${fN(S)}/2·${fN(tA)}} = ${f(k.vmax,3)} m/s`);
    T(ids.a, () => `a = {9S/2t^2} = {9·${fN(S)}/2·${fN(tA)}^2} = ${f(k.a,3)} m/s²`);
    T(ids.tmin, () => `t_{min} = √{{9S/2a_{adm}}} = √{{9·${fN(S)}/2·${fN(adm)}}} = ${f(k.tmin,2)} s`);
  };
  kin({ ta: 59, v: 62, a: 65, tmin: 68 }, kZ, inp.hZ, inp.tZ, inp.aadm);
  kin({ ta: 72, v: 75, a: 78, tmin: 81 }, kY, inp.SY, inp.tY, inp.aadm);
  kin({ ta: 85, v: 88, a: 91, tmin: 94 }, kX, inp.SX, inp.tX, inp.aadm);
  T(102, () => `a = √{a_{X}^2 + a_{Y}^2} = √{${f(kX.a,2)}^2 + ${f(kY.a,2)}^2} = ${f(V.a_rez,2)} m/s²`);

  // ---------- §2.1 masses ----------
  T(109, () => `mmort=mZ+mg=${fN(inp.mZ)}+${fN(inp.mg)}=${fN(V.mmort)} kg`);
  T(112, () => `mcw=α mmort=${fN(inp.alpha)}·${fN(V.mmort)}=${fN(V.mcw)} kg`);
  T(115, () => `mΣZ=mZ+mg+mcw=${fN(inp.mZ)}+${fN(inp.mg)}+${fN(V.mcw)}=${fN(V.mSZ_gol)} kg`);
  T(118, () => `mΣZ=mZ+mg+mp+mcw=${fN(inp.mZ)}+${fN(inp.mg)}+${fN(inp.mp)}+${fN(V.mcw)}=${fN(V.mSZ_piesa)} kg`);
  T(122, () => `mΣY=mY+mΣZ=${fN(inp.mY)}+${fN(V.mSZ_gol)}=${fN(V.mSY_gol)} kg`);
  T(125, () => `mΣY=mY+mΣZ=${fN(inp.mY)}+${fN(V.mSZ_piesa)}=${fN(V.mSY_piesa)} kg`);
  T(129, () => `mΣX=mX+mΣY=${fN(inp.mX)}+${fN(V.mSY_gol)}=${fN(V.mSX_gol)} kg`);
  T(132, () => `mΣX=mX+mΣY=${fN(inp.mX)}+${fN(V.mSY_piesa)}=${fN(V.mSX_piesa)} kg`);

  // ---------- §2.2 statics ----------
  T(138, () => `FG=mmort+mp-mcw g=${fN(V.mmort)}+${fN(inp.mp)}-${fN(V.mcw)}·9,81=${f(V.FG_piesa,1)} N`);
  T(141, () => `FG=mmort+mp-mcw g=${fN(V.mmort)}+0-${fN(V.mcw)}·9,81=${f(V.FG_gol,1)} N`);
  T(144, () => `FG=mmort+mp-mcw g=${fN(V.mmort)}+${fN(inp.mp)}-0·9,81=${f(V.FG_fara_cw,1)} N`);
  T(148, () => `Ff=μ mΣY g+F0Y=${fN(inp.mu,4)}·${fN(V.mSY_gol)}·9,81+${fN(inp.F0Y)}=${f(V.FfY_gol,1)} N`);
  T(151, () => `Ff=μ mΣY g+F0Y=${fN(inp.mu,4)}·${fN(V.mSY_piesa)}·9,81+${fN(inp.F0Y)}=${f(V.FfY_piesa,1)} N`);
  T(154, () => `Ff=μ mΣX g+F0X=${fN(inp.mu,4)}·${fN(V.mSX_gol)}·9,81+${fN(inp.F0X)}=${f(V.FfX_gol,1)} N`);
  T(157, () => `Ff=μ mΣX g+F0X=${fN(inp.mu,4)}·${fN(V.mSX_piesa)}·9,81+${fN(inp.F0X)}=${f(V.FfX_piesa,1)} N`);

  // ---------- §2.3 dynamics ----------
  T(162, () => `Fdin=mΣZ a=${fN(V.mSZ_gol)}·${f(kZ.a,3)}=${f(V.FdinZ_gol,1)} N`);
  T(164, () => `Fdin=mΣZ a=${fN(V.mSZ_piesa)}·${f(kZ.a,3)}=${f(V.FdinZ_piesa,1)} N`);
  T(167, () => `Fdin=mΣY a=${fN(V.mSY_gol)}·${f(kY.a,3)}=${f(V.FdinY_gol,1)} N`);
  T(169, () => `Fdin=mΣY a=${fN(V.mSY_piesa)}·${f(kY.a,3)}=${f(V.FdinY_piesa,1)} N`);
  T(172, () => `Fdin=mΣX a=${fN(V.mSX_gol)}·${f(kX.a,3)}=${f(V.FdinX_gol,1)} N`);
  T(174, () => `Fdin=mΣX a=${fN(V.mSX_piesa)}·${f(kX.a,3)}=${f(V.FdinX_piesa,1)} N`);
  T(178, () => `F=s FG+Ff+Fdin=+1·${f(V.FG_piesa,1)}+${fN(inp.F0Z)}+${f(V.FdinZ_piesa,1)}=${f(V.F_Z.rid_piesa_acc,1)} N`);
  T(181, () => `F=s FG+Ff-Fdin=-1·${f(V.FG_piesa,1)}+${fN(inp.F0Z)}-${f(V.FdinZ_piesa,1)}=${f(V.F_Z.cob_piesa_frn,1)} N`);
  T(184, () => `F=s FG+Ff+Fdin=-1·${f(V.FG_gol,1)}+${fN(inp.F0Z)}+${f(V.FdinZ_gol,1)}=${f(V.F_Z.cob_gol_acc,1)} N`);
  T(192, () => `F=s FG+Ff+Fdin=0+${f(V.FfY_piesa,1)}+${f(V.FdinY_piesa,1)}=${f(V.F_Y.dus_acc,1)} N`);
  T(195, () => `F=s FG+Ff+Fdin=0+${f(V.FfX_piesa,1)}+${f(V.FdinX_piesa,1)}=${f(V.F_X.dus_acc,1)} N`);

  // ---------- §2.4.1 screw ----------
  T(204, () => `0,95 nN=0,95·${V.nN_family}=${fN(V.n_lim)} rot/min`);
  const vmax5 = Number(kZ.vmax.toFixed(5));
  T(207, () => `ns=60 vmaxP=60·${f(vmax5,5)}0,010=${fi(60*vmax5/0.010)} rot/min`);
  T(209, () => `ns=60 vmaxP=60·${f(vmax5,5)}${f(V.surub.P/1000,3)}=${fi(V.ns)} rot/min`);
  T(212, () => `rred=P2π=${f(V.surub.P/1000,3)}2π=${m10(V.rred_Z,3,-3)} m`);
  T(215, () => `L=S+${f(V.L_surub-inp.hZ,2)}=${fN(inp.hZ)}+${f(V.L_surub-inp.hZ,2)}=${fN(V.L_surub)} m`);
  T(217, () => `Lc=S+${f(V.Lc-inp.hZ,2)}=${fN(inp.hZ)}+${f(V.Lc-inp.hZ,2)}=${fN(V.Lc)} m`);
  T(221, () => `d0 ns=${V.surub.d0}·${f(V.ns,3)}=${fi(V.d0n)} mm·rot/min`);
  T(224, () => `ncr=fn drLc2·107=18,9·${fN(V.surub.dr)}${fi(V.Lc_mm)}2·107=${fi(V.ncr)} rot/min`);
  T(227, () => `0,8 ncr=0,8·${fi(V.ncr)}=${fi(V.ncr_adm)} rot/min`);
  T(230, () => `Fk=fk dr4Lc2·104=20,4·${fN(V.surub.dr)}4${fi(V.Lc_mm)}2·104=${fi(V.Fk)} N`);
  T(232, () => `0,5 Fk=0,5·${fi(V.Fk)}=${fi(V.Fk_adm)} N`);
  T(235, () => `C0a2=10${TH}8002=5400 N`);
  const ns_rampa = V.ns / 2;
  const tiZdisp = () => fN(V.ti_Z,4); // doc shows "0,3" for v20
  T(239, () => `n_{m} = {∑n_{i} t_{i}/T_{c}} = {4·\\left(${fi(ns_rampa)}+${fi(V.ns)}+${fi(ns_rampa)}\\right)·${tiZdisp()}/${fN(V.Tc,4)}} = ${f(V.nm_Z,1)} rot/min`);
  T(242, () => `Fm=∑|Fi|3 ni ti∑ni ti1/3`);
  const Zf = V.F_Z;
  const Zord = [Zf.cob_gol_acc, Zf.cob_gol_mu, Zf.cob_gol_frn, Zf.rid_piesa_acc, Zf.rid_piesa_mu, Zf.rid_piesa_frn, Zf.cob_piesa_acc, Zf.cob_piesa_mu, Zf.cob_piesa_frn, Zf.rid_gol_acc, Zf.rid_gol_mu, Zf.rid_gol_frn];
  T(244, () => `= ∛\\left({${Zord.map((Fv,i)=>`${f(Math.abs(Fv),1)}^3·${fi(i%3===1?V.ns:ns_rampa)}`).join("+")}/4·(${fi(ns_rampa)}+${fi(V.ns)}+${fi(ns_rampa)})}\\right) = ${f(V.Fm_Z,1)} N`);
  
  T(247, () => `L10=CaFm3·106=${V.surub.Ca}${f(V.Fm_Z,1)}3·106=${m10(V.L10_Z,2,10)} rotații`);
  T(249, () => `L10h=L1060 nm=${m10(V.L10_Z,2,10)}60·${f(V.nm_Z,1)}=${m10(V.L10h_Z,2,5)} h`);
  T(253, () => `Js=J' L=${fN(V.surub['Jp_1e-4'],4)}·10-4·${f(V.L_surub,2)}=${m10(V.Js,3,-4)} kg·m2`);
  T(256, () => `mΣZ rred2=${fN(V.mSZ_piesa)}·${f(V.rred_Z*1000,3)}·10-32=${m10(V.mr2_Z_piesa,2,-4)} kg·m2`);
  T(258, () => `mΣZ rred2=${fN(V.mSZ_gol)}·${f(V.rred_Z*1000,3)}·10-32=${m10(V.mr2_Z_gol,2,-4)} kg·m2`);

  // ---------- §2.4.2 / §2.4.3 belt axes ----------
  Y.ax = 'ΣY'; Y.m_piesa_ref = V.mSY_piesa; Y.m_gol_ref = V.mSY_gol;
  X.ax = 'ΣX'; X.m_piesa_ref = V.mSX_piesa; X.m_gol_ref = V.mSX_gol;
  const belt = (P, A, S, Fmax) => {
    if (P.dp) T(P.dp, () => `d_{p} = {z·p/π} = {${A.z_ales}·10/π} = ${f(A.dp, 2)} mm`);
    T(P.nr, () => `n_{r} = {60 v_{max}/π d_{p}} = {60·${f(A.vmax4,4)}/π·${f(A.dp_m, 5)}} = ${f(A.nr,1)} rot/min`);
    T(P.nmot12, () => `nmot=nr i=${f(A.nr,1)}·${A.i}=${fi(A.nmot)} rot/min`);
    if (P.nmot16) T(P.nmot16, () => `nmot=nr i=${f(A.nr,1)}·${A.i_next}=${fi(A.nr_full * A.i_next)} rot/min`);
    T(P.rred, () => `r_{red} = {d_{p}/2i} = {${f(A.dp_m, 5)}/2·${A.i}} = ${f(A.rred*1e3,3)}·10^{-3} m`);
    T(P.Mout, () => `M_{out} = {F_{max}·d_{p}/2·η_{c}} = {${f(Fmax,1)}·${f(A.dp_m, 5)}/2·0,96} = ${f(A.Mout_peak,2)} N·m`);
    T(P.Mout12, () => `1,2 Mout=1,2·${f(A.Mout_peak,2)}=${f(A.Mout_peak_12,1)} N·m`);
    T(P.Mech, () => `Mout,ech=∑iMout,i2 tiTc=${f(A.ti,4)}·${A.Mout_faze.map(M => f(Math.abs(M),2)).join('2+')}2${fN(V.Tc,4)}=${f(A.Mout_ech,1)} N·m`);
    T(P.Fbelt, () => `1,3 Fmax=1,3·${f(Fmax,1)}=${fi(A.F_belt_min)} N`);
    T(P.cCapat, () => `c=csp1L1+1L2=${f(A.belt[A.belt_ales].csp,2)}·106·1${f(A.L1_end,2)}+1${f(A.L2_end,2)}=${m10(A.c_capat,2,6)} N/m`);
    T(P.feCapat, () => `fe = {1/2π}·√{{${f(A.c_capat / 1e6, 2)}·10⁶/${fN(A.m_piesa_ref)}}} = ${f(A.fe_capat,1)} Hz`);
    T(P.Lmij, () => `L1=L2=S+${f(2*A.L1_end,2)}2=${fN(S)}+${f(2*A.L1_end,2)}2=${f(A.L_mij,2)} m`);
    T(P.c25, () => `c=csp1L1+1L2=${f(A.belt[A.trial || A.belt_ales].csp,2)}·106·1${f(A.L_mij,2)}+1${f(A.L_mij,2)}=${m10(A.belt[A.trial || A.belt_ales].c_mid,2,6)} N/m`);
    T(P.fe25, () => `fe = {1/2π}·√{{${f(A.belt[A.trial || A.belt_ales].c_mid / 1e6, 2)}·10⁶/${fN(A.m_piesa_ref)}}} = ${f(A.belt[A.trial || A.belt_ales].fe_mid,1)} Hz`);
    T(P.c32, () => { const b32 = A.belt[A.belt_ales]; return `c=csp1L1+1L2=${f(b32.csp,2)}·106·1${f(A.L_mij,2)}+1${f(A.L_mij,2)}=${m10(b32.c_mid,2,6)} N/m`; });
    T(P.fe32, () => { const b32 = A.belt[A.belt_ales]; return `fe = {1/2π}·√{{${f(b32.c_mid / 1e6, 2)}·10⁶/${fN(A.m_piesa_ref)}}} = ${f(b32.fe_mid,1)} Hz`; });
    if (P.mr) {
      // SB-Y + CD-X (mersul exemplului): roțile se calculează aici — mr → Jroți;
      // mcurea și Jcurea trec în proză (paragrafele 401/406)
      T(P.mr, () => `m_{r} = {ρ·π·d_{p}^2·b/4} = {7850·π·${f(A.dp_m, 5)}^2·${f(A.bw, 3)}/4} = ${f(A.mr, 2)} kg`);
      T(P.Jroti, () => `J_{roti} = {m_{r}·d_{p}^2/4} = {${f(Math.round(A.mr * 100) / 100, 2)}·${f(A.dp_m, 5)}^2/4} = ${f(Math.round(A.mr * 100) / 100 * (A.dp_m / 2) ** 2 / 1e-4, 1)}·10^{-4} kg·m^{2}`);
    } else {
      T(P.mcurea, () => `mcurea=2 S+0,3 m'=2·${fN(S)}+0,3·${fN(V.mp_belt)}=${f(A.mcurea,3)} kg`);
      T(P.Jcurea, () => `mcureadp22=${f(A.mcurea,3)}\u00B7${f(A.dp_m / 2, 5)}2=${m10(A.Jcurea,1,-4)} kg\u00B7m2`);
    }
    T(P.mr2p, () => `m_{${A.ax}}·(d_{p}/2)^{2} = ${fN(A.m_piesa_ref)}·${f(A.dp_m / 2, 5)}^{2} = ${f(A.mr2_piesa,4)} kg·m^{2}`);
    T(P.mr2g, () => `m_{${A.ax}}·(d_{p}/2)^{2} = ${fN(A.m_gol_ref)}·${f(A.dp_m / 2, 5)}^{2} = ${f(A.mr2_gol,4)} kg·m^{2}`);
    T(P.Jtri2, () => `{J_{tr}+J_{c}/i^2} = {\\left(${f((P.mr ? Math.round(A.mr * 100) / 100 : A.mr) * (A.dp_m / 2) ** 2 / 1e-4, 1)}+${f(A.Jcurea/1e-4,1)}+${f(A.Jc/1e-4,1)}\\right)·10^{-4}/${A.i}^2} = ${f(A.Jtr_plus_Jc_i2*1e4,2)}·10^{-4} kg·m2`);
    T(P.mr2i2, () => `{m r_{tr}^2/i^2} = {${f(A.mr2_piesa,4)}/${A.i}^2} = ${f(A.mr2_i2_piesa*1e4,2)}·10^{-4} kg·m²`);
  };
  if (Y.tip === 'CD') {
    belt({ nr: 267, nmot12: 270, nmot16: 272, rred: 275, Mout: 282, Mout12: 285, Mech: 288, Fbelt: 299, cCapat: 302, feCapat: 304, Lmij: 307, c25: 310, fe25: 312, c32: 315, fe32: 317, mcurea: 328, Jcurea: 331, mr2p: 334, mr2g: 336, Jtri2: 339, mr2i2: 342 }, Y, inp.SY, V.Fmax_Y);
    T(263, () => `dp=z pπ=${Y.z_ales}·10π=${f(Y.dp, 2)} mm`);
    T(292, () => `\u0394sjoc=joc60\u00B7\u03C0180\u00B7dp2=${Y.rp_joc_std}60\u00B7\u03C0180\u00B7${f(Y.dp / 2, 2)}=${f(Y.ds_joc_std,3)} mm`);
    T(295, () => `\u0394sjoc=joc60\u00B7\u03C0180\u00B7dp2=${Y.rp_joc_R}60\u00B7\u03C0180\u00B7${f(Y.dp / 2, 2)}=${f(Y.ds_joc_R,3)} mm`);
    T(322, () => `mr=\u03C1 \u03C0dp22b=7850\u00B7\u03C0\u00B7${f(Y.dp_m / 2, 5)}\u00B2\u00B7${f(V.bw_Y,3)}=${f(Y.mr,2)} kg`);
    T(325, () => `Jro\u021Bi=2\u00B712 mrdp22=2\u00B712\u00B7${f(Y.mr,2)}\u00B7${f(Y.dp_m / 2, 5)}\u00B2=${m10(Y.Jroti,1,-4)} kg\u00B7m2`);
  } else {
    // §2.4.2 Y: șurub cu bile (SB), montat direct pe motor (i = 1) — mersul exemplului:
    // pașii 16/20/25 → alegere → rred → L → [tabel pași] → Lc → d0n → ncr (ales + ȘB 20×20)
    // → 0,8ncr → Fk → 0,5Fk → C0a/2 → nm → Fm → L10 → L10h → Js → Jc → mr2 p/g
    // → raportul 25/16 → pătrat → Jext p/g
    const yC = (P) => Y.candidates.find(c => c.P === P);
    const sc20 = yC(20).sc;                       // șurubul de comparație: ȘB 20×20
    const nsY = (P) => fi(yC(P).ns);
    // exponenți dinamici pentru L10/L10h (exemplu: 2,41·10¹² rotații; 8,0·10⁷ h)
    const L10e = Math.floor(Math.log10(Y.L10));
    let Lh1e = Math.floor(Math.log10(Y.L10h));
    let Lh1m = Y.L10h / 10 ** Lh1e;
    if (Lh1m >= 9.95) { Lh1e++; Lh1m = Y.L10h / 10 ** Lh1e; }
    // Lc afișat cu o zecimală când e suficient (exemplu: 1,0 m, nu 1 m)
    const LcD = (Math.round(Y.Lc * 100) % 10 === 0) ? f(Y.Lc, 1) : fN(Y.Lc, 2);
    T(263, () => `n_{s} = {60·v_{max}/P} = {60·${f(Y.vmax4,4)}/${f(Y.pitchExamples[0].P/1000,3)}} = ${fi(Y.pitchExamples[0].ns)} rot/min`);
    T(267, () => `n_{s} = {60·v_{max}/P} = {60·${f(Y.vmax4,4)}/${f(Y.pitchExamples[1].P/1000,3)}} = ${fi(Y.pitchExamples[1].ns)} rot/min`);
    T(270, () => `n_{s} = {60·v_{max}/P} = {60·${f(Y.vmax4,4)}/${f(Y.pitchExamples[2].P/1000,3)}} = ${fi(Y.pitchExamples[2].ns)} rot/min`);
    T(272, () => `r_{red} = {P/2π} = {${f(Y.P / 1000, 3)}/2π} = ${f(Y.rred*1e3,3)}·10^{-3} m`);
    T(275, () => `L = S_{Y}+${f(Y.L-inp.SY,2)} = ${fN(inp.SY)}+${f(Y.L-inp.SY,2)} = ${fN(Y.L)} m`);
    T(282, () => `L_{c} = S_{Y}+${f(Y.Lc-inp.SY,2)} = ${fN(inp.SY)}+${f(Y.Lc-inp.SY,2)} = ${LcD} m`);
    T(285, () => `d_{0}·n_{s} = ${Y.surub.d0}·${f(Y.ns,3)} = ${fi(Y.ns * Y.surub.d0)} mm·rot/min`);
    T(288, () => `n_{cr} = {f_{n}·d_{r}/L_{c}^2}·10^7 = {18,9·${f(Y.surub.dr,1)}/${fi(Y.Lc_mm)}^2}·10^7 = ${fi(Y.ncr)} rot/min`);
    T(292, () => `n_{cr} = {f_{n}·d_{r}/L_{c}^2}·10^7 = {18,9·${f(sc20.dr,1)}/${fi(Y.Lc_mm)}^2}·10^7 = ${fi(yC(20).ncr)} rot/min`);
    T(295, () => `0,8·n_{cr} = 0,8·${fi(Y.ncr)} = ${fi(Y.ncr_adm)} rot/min`);
    T(299, () => `F_{k} = {f_{k}·d_{r}^4/L_{c}^2}·10^4 = {20,4·${f(Y.surub.dr,1)}^4/${fi(Y.Lc_mm)}^2}·10^4 = ${fi(Y.Fk)} N`);
    T(302, () => `0,5·F_{k} = 0,5·${fi(Y.Fk)} = ${fi(Y.Fk_adm)} N`);
    T(304, () => `C_{0a}/2 = {${fi(Y.surub.C0a)}/2} = ${fi(Y.C0a_adm)} N`);
    T(307, () => `n_{m} = {∑n_{i} t_{i}/T_{c}} = {2·\\left(${fi(Math.round(Y.ns/2))}+${fi(Y.ns)}+${fi(Math.round(Y.ns/2))}\\right)·${f(Y.ti,4)}/${fN(V.Tc,4)}} = ${f(Y.nm,1)} rot/min`);
    T(310, () => `F_{m} = ∛\\left({∑|F_{i}|^3·n_{i}·t_{i}/∑n_{i}·t_{i}}\\right)`);
    T(312, () => `= ∛\\left({${Y.F_faze.map((Fv, i) => `${f(Math.abs(Fv),1)}^3·${fi(i % 3 === 1 ? Y.ns : Y.ns/2)}`).join('+')}/2·(${fi(Y.ns/2)}+${fi(Y.ns)}+${fi(Y.ns/2)})}\\right) = ${f(Y.Fm,1)} N`);
    T(315, () => `L_{10} = (C_{a}/F_{m})^3·10^6 = (${fi(Y.surub.Ca)}/${f(Y.Fm,1)})^3·10^6 = ${f(Y.L10/10**L10e,2)}·10^{${L10e}} rotații`);
    T(317, () => `L_{10h} = {L_{10}/60·n_{m}} = {${f(Y.L10/10**L10e,2)}·10^{${L10e}}/60·${f(Y.nm,1)}} = ${f(Lh1m,1)}·10^{${Lh1e}} h`);
    T(322, () => `J_{s} = J′·L = ${f(Y.surub['Jp_1e-4'],1)}·10^{-4}·${f(Y.L,2)} = ${f(Y.Js/1e-4,2)}·10^{-4} kg·m^{2}`);
    T(325, () => `J_{c} = ${f(Y.Jc/1e-4,1)}·10^{-4} kg·m^{2}`);
    T(328, () => `m_{ΣY}·r_{red}^{2} = ${fN(V.mSY_piesa)}·${f(Y.rred*1e3,3)}^{2}·10^{-6} = ${f(Y.mr2_piesa/1e-4,2)}·10^{-4} kg·m^{2}`);
    T(331, () => `m_{ΣY}·r_{red}^{2} = ${fN(V.mSY_gol)}·${f(Y.rred*1e3,3)}^{2}·10^{-6} = ${f(Y.mr2_gol/1e-4,2)}·10^{-4} kg·m^{2}`);
    T(334, () => `r_{red}(25)/r_{red}(16) = {${Y.P}/16} = ${f(Y.P/16,2)}`);
    T(336, () => `({${Y.P}/16})^{2} = ${f((Y.P/16)**2,2)}`);
    T(339, () => `J_{ext} = J_{s}+J_{c}+m_{ΣY}·r_{red}^{2} = \\left(${f((Y.Js+Y.Jc)/1e-4,2)}+${f(Y.mr2_piesa/1e-4,2)}\\right)·10^{-4} = ${f(V.Jext_Y/1e-4,V.beltStudy?2:1)}·10^{-4} kg·m^{2}`);
    T(342, () => `J_{ext} = J_{s}+J_{c}+m_{ΣY}·r_{red}^{2} = \\left(${f((Y.Js+Y.Jc)/1e-4,2)}+${f(Y.mr2_gol/1e-4,2)}\\right)·10^{-4} = ${f(V.Jext_Y_gol/1e-4,V.beltStudy?2:1)}·10^{-4} kg·m^{2} (în gol)`);
  }
  if (X.tip === 'CD') {
    // §2.4.3 X (belt): mersul exemplului — dp → nr → nmot → rred, comparația i_next în proză
    // coada de inerții: la SB-Y roțile intră aici (mr/Jroți, ca în exemplu, mcurea în proză);
    // la belt-belt (v20) rămân mcurea/Jcurea — roțile sunt deja în §2.4.2
    const tailX = Y.tip === 'CD'
      ? { mcurea: 396, Jcurea: 399, mr2p: 402, mr2g: 404, Jtri2: 407, mr2i2: 410 }
      : { mr: 396, Jroti: 399, mr2p: 402, mr2g: 404, Jtri2: 407, mr2i2: 410 };
    belt({ dp: 348, nr: 351, nmot12: 353, rred: 356, Mout: 363, Mout12: 366, Mech: 369, Fbelt: 373, cCapat: 376, feCapat: 378, Lmij: 381, c25: 384, fe25: 386, c32: 389, fe32: 391, ...tailX }, X, inp.SX, V.Fmax_X);
  } else {
    // §2.4.3 X: cremalieră – pinion (CP) + reductor RP-060
    T(348, () => `n_{r} = {60 v_{max}/π d_{p}} = {60·${f(X.vmax4,4)}/π·${f(X.dp_m,3)}} = ${f(X.nr,1)} rot/min`);
    T(351, () => `n_{mot} = n_{r}·i = ${f(X.nr,1)}·${X.i} = ${fi(X.nmot)} rot/min`);
    T(353, () => `n_{mot} = n_{r}·i = ${f(X.nr,1)}·${X.i_next} = ${fi(X.nr*X.i_next)} rot/min`);
    T(356, () => `r_{red} = {d_{p}/2i} = {${f(X.dp_m,3)}/2·${X.i}} = ${f(X.rred*1e3,3)}·10^{-3} m`);
    T(363, () => `M_{out} = {F_{max}·d_{p}/2·η_{c}} = {${f(V.Fmax_X,1)}·${f(X.dp_m,3)}/2·0,95} = ${f(X.Mout_peak,2)} N·m`);
    T(366, () => `1,2·M_{out} = 1,2·${f(X.Mout_peak,2)} = ${f(X.Mout_peak_12,1)} N·m`);
    T(369, () => `M_{out,ech} = √{{∑M_{out,i}^{2}·t_{i}/T_{c}}} = √{{${f(X.ti,4)}·\\left(${X.Mout_faze.map(M => f(Math.abs(M),2)).join('^{2}+')}^{2}\\right)/${fN(V.Tc,4)}}} = ${f(X.Mout_ech,1)} N·m`);
    T(373, () => `1,3·F_{max} = 1,3·${f(V.Fmax_X,1)} = ${fi(X.F_13)} N`);
    T(376, () => `Δs_{joc} = {joc·π·d_{p}/2·60·180} = {${X.rp_joc_std}·π·${f(X.dp,0)}/2·60·180} = ${f(X.ds_joc_std,3)} mm`);
    T(378, () => `Δs_{joc} = {joc·π·d_{p}/2·60·180} = {${X.rp_joc_R}·π·${f(X.dp,0)}/2·60·180} = ${f(X.ds_joc_R,3)} mm`);
    // cremaliera: deplasarea la o rotație, rezoluția encoderului, frecvența de angrenare, lungimea
    const u_pin = Math.PI * X.dp_mm;                          // mm la o rotație a pinionului
    const u_mot = u_pin / X.i;                                // mm la o rotație a motorului
    T(381, () => `u = π·d_{p} = π·${f(X.dp_mm,0)} = ${f(u_pin,1)} mm`);
    T(384, () => `u/i = {${f(u_pin,1)}/${X.i}} = ${f(u_mot,2)} mm`);
    T(386, () => `Δs_{rez} = u/i/2^{20} = ${f(u_mot,2)}/${fi(2**20)} = ${f(u_mot/2**20*1e5,3)}·10^{-5} mm`);
    T(389, () => `f_{ang} = {z·n_{r}/60} = {${X.z_ales}·${f(X.nr,1)}/60} = ${f(X.z_ales*X.nr/60,1)} Hz`);
    T(391, () => `L_{crem} = S_{X}+2·s_{cap} = ${fN(inp.SX)}+2·${f(V.endAllowanceX,2)} = ${f(inp.SX+2*V.endAllowanceX,2)} m`);
    // inerțiile — ordinea exemplului: mr → Jpinion → mr2 piesă/gol → (Jtr+Jc)/i² → m·rtr²/i²
    T(396, () => `m_{r} = ρ·π·(d_{p}/2)^{2}·b = 7850·π·${f(X.dp_m/2,4)}^{2}·${f(X.b_pinion,3)} = ${f(X.mr,2)} kg`);
    T(399, () => `J_{pinion} = m_{r}·(d_{p}/2)^{2}/2 = ${f(X.mr,2)}·${f(X.dp_m/2,4)}^{2}/2 = ${f(X.Jpinion/1e-3,2)}·10^{-3} kg·m^{2}`);
    T(402, () => `m_{ΣX}·(d_{p}/2)^{2} = ${fN(V.mSX_piesa)}·${f(X.dp_m/2,4)}^{2} = ${f(X.mr2_piesa,3)} kg·m^{2}`);
    T(404, () => `m_{ΣX}·(d_{p}/2)^{2} = ${fN(V.mSX_gol)}·${f(X.dp_m/2,4)}^{2} = ${f(X.mr2_gol,3)} kg·m^{2}`);
    T(407, () => `{J_{tr}+J_{c}/i^2} = {\\left(${f(X.Jpinion/1e-3,2)}+${f(X.Jc/1e-4/10,2)}\\right)·10^{-3}/${X.i}^2} = ${f(X.Jtr_plus_Jc_i2*1e4,2)}·10^{-4} kg·m2`);
    T(410, () => `{m r_{tr}^2/i^2} = {${f(X.mr2_piesa,3)}/${X.i}^2} = ${f(X.mr2_i2_piesa*1e3,2)}·10^{-3} kg·m²`);
  }

  // ---------- §2.5 reduction ----------
  T(416, () => `εmot=arred=${f(kZ.a,3)}${f(V.rred_Z*1000,4)}·10-3=${fi(V.eps_Z)} rad/s2`);
  T(418, () => `εmot=arred=${f(kY.a,3)}${m10(Y.rred,4,-3)}=${fi(V.eps_Y)} rad/s2`);
  T(420, () => `ε_{mot} = {a/r_{red}} = {${f(kX.a,3)}/${f(X.rred*1e3,4)}·10^{(-3)}} = ${fi(V.eps_X)} rad/s^{2}`);
  T(423, () => `Ωmot=2π nmot60=2π·${fi(V.ns)}60=${f(V.Omega_Z,1)} rad/s`);
  T(425, () => `Ωmot=2π nmot60=2π·${fi(Y.nmot)}60=${f(V.Omega_Y,1)} rad/s`);
  T(427, () => `Ωmot=2π nmot60=2π·${fi(X.nmot)}60=${f(V.Omega_X,1)} rad/s`);

  const e4c = x => m10(x, 2, -4);
  const JtrZ = V.Js / 1e-4;
  T(431, () => `J_{Σ}=J_{r}+J_{fr}+J_{red}+{J_{tr}+J_{c}/i^2}+{m r_{tr}^2/i^2}=\\left(${f(mZ['Jr_1e-4'],2)}+${f(mZ['Jfr_1e-4'],2)}+0+{${f(JtrZ,3)}+0,2/1^2}+{${f(V.mr2_Z_piesa/1e-4,2)}/1^2}\\right)·10^{-4}=${f(D.JS_Z*1e4,2)}·10^{-4} kg·m2`);
  T(434, () => `Jext=JΣ-Jr-Jfr=${f(D.JS_Z/1e-4,2)}-${f(mZ['Jr_1e-4'],2)}-${f(mZ['Jfr_1e-4'],2)}·10-4=${e4c(V.Jext_Z)} kg·m2`);
  T(438, () => Y.tip === 'SB'
    ? `J_{Σ}=J_{r}+J_{fr}+J_{red}+{J_{tr}+J_{c}/i^2}+{m r_{tr}^2/i^2}=\\left(${f(mY['Jr_1e-4'],2)}+0+0+${f(Y.Jtr_plus_Jc_i2/1e-4,2)}+${f(Y.mr2_i2_piesa/1e-4,2)}\\right)·10^{-4}=${f(D.JS_Y*1e4,2)}·10^{-4} kg·m2`
    : `J_{Σ}=J_{r}+J_{fr}+J_{red}+{J_{tr}+J_{c}/i^2}+{m r_{tr}^2/i^2}=\\left(${f(mY['Jr_1e-4'],2)}+0+${f(Y.Jred_input*1e4,2)}+${f(Y.Jtr_plus_Jc_i2/1e-4,2)}+${f(Y.mr2_i2_piesa/1e-4,2)}\\right)·10^{-4}=${f(D.JS_Y*1e4,2)}·10^{-4} kg·m2`);
  T(440, () => `Jext=JΣ-Jr-Jfr=${f(D.JS_Y/1e-4,2)}-${f(mY['Jr_1e-4'],2)}-0·10-4=${e4c(V.Jext_Y)} kg·m2`);
  T(442, () => Y.tip === 'SB'
    ? `J_{ext}=J_{red}+{J_{tr}+J_{c}/i^2}+{m r_{tr}^2/i^2}=\\left(0+${f(Y.Jtr_plus_Jc_i2/1e-4,2)}+${f(Y.mr2_i2_gol/1e-4,2)}\\right)·10^{-4}=${f(V.Jext_Y_gol*1e4,2)}·10^{-4} kg·m2 (în gol)`
    : `J_{ext}=J_{red}+{J_{tr}+J_{c}/i^2}+{m r_{tr}^2/i^2}=\\left(${f(Y.Jred_input*1e4,2)}+${f(Y.Jtr_plus_Jc_i2/1e-4,2)}+${f(Y.mr2_i2_gol/1e-4,2)}\\right)·10^{-4}=${f(V.Jext_Y_gol*1e4,2)}·10^{-4} kg·m2 (în gol)`);
  T(445, () => X.tip === 'CR'
    ? `J_{Σ}=J_{r}+J_{fr}+J_{red}+{J_{tr}+J_{c}/i^2}+{m r_{tr}^2/i^2}=\\left(${f(mX['Jr_1e-4'],2)}+0+${fN(X.Jred_input/1e-4)}+${f(X.Jtr_plus_Jc_i2/1e-4,2)}+${f(X.mr2_i2_piesa/1e-4,1)}\\right)·10^{-4}=${f(D.JS_X*1e4,1)}·10^{-4} kg·m2`
    : `J_{Σ}=J_{r}+J_{fr}+J_{red}+{J_{tr}+J_{c}/i^2}+{m r_{tr}^2/i^2}=\\left(${f(mX['Jr_1e-4'],2)}+0+${f(X.Jred_input*1e4,2)}+${f(X.Jtr_plus_Jc_i2/1e-4,2)}+${f(X.mr2_i2_piesa/1e-4,2)}\\right)·10^{-4}=${f(D.JS_X*1e4,2)}·10^{-4} kg·m2`);
  T(447, () => `Jext=JΣ-Jr-Jfr=${f(D.JS_X/1e-4,2)}-${f(mX['Jr_1e-4'],2)}-0·10-4=${e4c(V.Jext_X)} kg·m2`);
  T(449, () => X.tip === 'CR'
    ? `J_{ext}=J_{red}+{J_{tr}+J_{c}/i^2}+{m r_{tr}^2/i^2}=\\left(${fN(X.Jred_input/1e-4)}+${f(X.Jtr_plus_Jc_i2/1e-4,2)}+${f(X.mr2_i2_gol/1e-4,1)}\\right)·10^{-4}=${f(V.Jext_X_gol*1e4,1)}·10^{-4} kg·m2 (în gol)`
    : `J_{ext}=J_{red}+{J_{tr}+J_{c}/i^2}+{m r_{tr}^2/i^2}=\\left(${f(X.Jred_input*1e4,2)}+${f(X.Jtr_plus_Jc_i2/1e-4,2)}+${f(X.mr2_i2_gol/1e-4,2)}\\right)·10^{-4}=${f(V.Jext_X_gol*1e4,2)}·10^{-4} kg·m2 (în gol)`);

  // ---------- §2.6 load diagrams ----------
  T(459, () => `M_{J} = \\left(J_{r}+J_{fr}+J_{red}+{J_{tr}+J_{c}/i^2}\\right) ε_{mot} = \\left(${f(mZ['Jr_1e-4'],2)}+${f(mZ['Jfr_1e-4'],2)}+0+${f((V.Js+V.Jc)/1e-4,3)}\\right)·10^{-4}·${fi(V.eps_Z)} = ${f(D.MJ_Z,3)} N·m`);
  T(461, () => Y.tip === 'SB'
    ? `M_{J} = \\left(J_{r}+J_{fr}+J_{red}+{J_{tr}+J_{c}/i^2}\\right) ε_{mot} = \\left(${f(mY['Jr_1e-4'],2)}+0+0+${f(Y.Jtr_plus_Jc_i2/1e-4,2)}\\right)·10^{-4}·${fi(V.eps_Y)} = ${f(D.MJ_Y,3)} N·m`
    : `M_{J} = \\left(J_{r}+J_{fr}+J_{red}+{J_{tr}+J_{c}/i^2}\\right) ε_{mot} = \\left(${f(mY['Jr_1e-4'],2)}+0+${f(Y.Jred_input*1e4,2)}+${f(Y.Jtr_plus_Jc_i2/1e-4,2)}\\right)·10^{-4}·${fi(V.eps_Y)} = ${f(D.MJ_Y,3)} N·m`);
  T(463, () => X.tip === 'CR'
    ? `M_{J} = \\left(J_{r}+J_{fr}+J_{red}+{J_{tr}+J_{c}/i^2}\\right) ε_{mot} = \\left(${f(mX['Jr_1e-4'],2)}+0+${fN(X.Jred_input/1e-4)}+${f(X.Jtr_plus_Jc_i2/1e-4,2)}\\right)·10^{-4}·${fi(V.eps_X)} = ${f(D.MJ_X,3)} N·m`
    : `M_{J} = \\left(J_{r}+J_{fr}+J_{red}+{J_{tr}+J_{c}/i^2}\\right) ε_{mot} = \\left(${f(mX['Jr_1e-4'],2)}+0+${f(X.Jred_input*1e4,2)}+${f(X.Jtr_plus_Jc_i2/1e-4,2)}\\right)·10^{-4}·${fi(V.eps_X)} = ${f(D.MJ_X,3)} N·m`);
  T(467, () => `MF=F rredη=${f(V.F_Z.rid_piesa_acc,1)}·${f(V.rred_Z*1000,3)}·10-3${f(V.surub.eta,2)}=${f(D.Z[3].MF,3)} N·m`);
  T(470, () => `MF=F rred η=${f(V.F_Z.cob_piesa_frn,1)}·${f(V.rred_Z*1000,3)}·10-3·${f(V.surub.eta,2)}=${f(D.Z[8].MF,3)} N·m`);
  T(473, () => `M=MF+MJ=${f(D.Z[3].MF,3)}+${f(D.MJ_Z,3)}=${f(D.Z[3].M,3)} N·m`);
  T(476, () => `M=MF+MJ=${f(D.Z[8].MF,3)}-${f(D.MJ_Z,3)}=${f(D.Z[8].M,3)} N·m`);
  T(483, () => `Mhold,p=FG rredη=${f(V.FG_piesa,1)}·${f(V.rred_Z*1000,3)}·10-3${f(V.surub.eta,2)}=${f(D.Mhold_p,3)} N·m`);
  T(485, () => `Mhold,g=FG rredη=${f(V.FG_gol,1)}·${f(V.rred_Z*1000,3)}·10-3${f(V.surub.eta,2)}=${f(D.Mhold_g,3)} N·m`);
  T(489, () => `Mech=∑Mi2 tiTc`);
  T(491, () => `= √{{${tiZdisp()}·(${D.Z.map(r=>f(Math.abs(r.M),3)+"^2").join("+")})+${fN(V.thold_p,4)}·${f(D.Mhold_p,3)}^2+${fN(V.thold_g,4)}·${f(D.Mhold_g,3)}^2/${fN(V.Tc,4)}}} = ${f(D.Mech_Z,3)} N·m`);
  T(495, () => `Mhold=FG rredη=${f(V.FG_fara_cw,1)}·${f(V.rred_Z*1000,3)}·10-3${f(V.surub.eta,2)}=${f(D.Mhold_fara_cw,2)} N·m`);
  T(499, () => Y.tip === 'SB'
    ? `M_{F} = {F·r_{red}/η} = {${f(V.F_Y.dus_acc,1)}·${f(Y.rred*1e3,3)}·10^{-3}/${f(Y.eta,2)}} = ${f(D.Y[0].MF,3)} N·m`
    : `MF=F rredηc ηred=${f(V.F_Y.dus_acc,1)}·${m10(Y.rred,3,-3)}0,96·0,94=${f(D.Y[0].MF,3)} N·m`);
  T(502, () => `M=MF+MJ=${f(D.Y[0].MF,3)}+${f(D.MJ_Y,3)}=${f(D.Y[0].M,3)} N·m`);
  T(506, () => X.tip === 'CR'
    ? `M_{F} = {F·r_{red}/η_{c}·η_{red}} = {${f(V.F_X.dus_acc,1)}·${f(X.rred*1e3,3)}·10^{-3}/0,95·${f(X.eta_red,2)}} = ${f(D.X[0].MF,3)} N·m`
    : `M_{F} = {F·r_{red}/η_{c}·η_{red}} = {${f(V.F_X.dus_acc,1)}·${m10(X.rred,3,-3)}/0,96·${f(X.eta_red,2)}} = ${f(D.X[0].MF,3)} N·m`);
  T(509, () => `M=MF+MJ=${f(D.X[0].MF,3)}+${f(D.MJ_X,3)}=${f(D.X[0].M,3)} N·m`);
  T(516, () => `M_{ech} = √{{∑M_{i}^2·t_{i}/T_{c}}} = √{{${f(Y.ti,4)}·(${D.Y.map(r=>f(Math.abs(r.M),3)+"^2").join("+")})/${fN(V.Tc,4)}}} = ${f(D.Mech_Y,3)} N·m`);
  T(519, () => `M_{ech} = √{{∑M_{i}^2·t_{i}/T_{c}}} = √{{${f(X.ti,4)}·(${D.X.map(r=>f(Math.abs(r.M),3)+"^2").join("+")})/${fN(V.Tc,4)}}} = ${f(D.Mech_X,3)} N·m`);
  T(525, () => `P=Fmax vmaxη=${f(V.Fmax_Z,1)}·${f(kZ.vmax,3)}${f(V.surub.eta,2)}=${fi(V.Fmax_Z*kZ.vmax/V.surub.eta)} W`);
  T(527, () => Y.tip === 'SB'
    ? `P = {F_{max}·v_{max}/η} = {${f(V.Fmax_Y,1)}·${f(kY.vmax,3)}/${f(Y.eta,2)}} = ${fi(V.Fmax_Y*kY.vmax/Y.eta)} W`
    : `P=Fmax vmaxηc ηred=${f(V.Fmax_Y,1)}·${f(kY.vmax,3)}0,96·${f(Y.eta_red,2)}=${fi(V.Fmax_Y*kY.vmax/Y.eta)} W`);
  T(529, () => X.tip === 'CR'
    ? `P = {F_{max}·v_{max}/η_{c}·η_{red}} = {${f(V.Fmax_X,1)}·${f(kX.vmax,3)}/0,95·${f(X.eta_red,2)}} = ${fi(V.Fmax_X*kX.vmax/X.eta)} W`
    : `P=Fmax vmaxηc ηred=${f(V.Fmax_X,1)}·${f(kX.vmax,3)}0,96·${f(X.eta_red,2)}=${fi(V.Fmax_X*kX.vmax/X.eta)} W`);

  // ---------- §3 motors ----------
  const rat = (Jext, Jr) => `J_{ext}/J_{r} = {${f(Jext/1e-4,2)}/${fN(Jr)}} = ${f(Jext/(Jr*1e-4),1)}`;
  // Z: first candidate passing cuplu+turație+frână with rap<=20 (excl. SM-10-150), and the adopted motor
  const candsZ = V.candZ.filter(c => c.brake_ok && D.Mech_Z <= 1.0 * c.m.MN && 1.2 * D.Mmax_Z <= c.m.Mmax && V.ns <= c.m.nN && c.rap <= 20 && c.m.tip !== 'SM-10-150');
  const firstZ = candsZ[0] || { m: { 'Jr_1e-4': 0.28 } };
  T(535, () => `1,5 Mhold=1,5·${f(D.Mhold_p,3)}=${f(1.5*D.Mhold_p,2)} N·m`);
  T(538, () => rat(V.Jext_Z, firstZ.m['Jr_1e-4']));
  T(540, () => rat(V.Jext_Z, mZ.tip==='SM-08-075' && X.tip==='CR' ? 2.65 : mZ['Jr_1e-4']));
  T(545, () => `Mech=${f(D.Mech_Z,3)} N·m${D.Mech_Z<=V.kamb*mZ.MN?"≤":">"}kamb MN=${f(V.kamb,3)}·${f(mZ.MN,2)}≈${f(V.kamb*mZ.MN,2)} N·m`);
  T(548, () => `MechMN=${f(D.Mech_Z,3)}${f(mZ.MN,2)}=${f(D.Mech_Z/mZ.MN,2)}`);
  T(552, () => `1,2 Mmax=1,2·${f(D.Mmax_Z,3)}=${f(1.2*D.Mmax_Z,2)} N·m${1.2*D.Mmax_Z<=mZ.Mmax?"≤":">"}Mmax,mot=${f(mZ.Mmax,2)} N·m`);
  T(557, () => rat(V.Jext_Z_gol, mZ['Jr_1e-4']));
  T(562, () => `Pvârf=Mmax Ωmot=${f(D.Mmax_Z,3)}·${f(V.Omega_Z,1)}=${fi(D.Pvarf_Z)} W`);
  T(567, () => rat(V.Jext_Y, 0.28));
  T(569, () => rat(V.Jext_Y, 1.13));
  T(571, () => rat(V.Jext_Y, mY['Jr_1e-4']));
  T(574, () => rat(V.Jext_Y_gol, mY['Jr_1e-4']));
  T(577, () => `MechMN=${f(D.Mech_Y,3)}${f(mY.MN,2)}=${f(D.Mech_Y/mY.MN,2)}`);
  T(580, () => `1,2 Mmax=1,2·${f(D.Mmax_Y,3)}=${f(1.2*D.Mmax_Y,2)} N·m${1.2*D.Mmax_Y<=mY.Mmax?"≤":">"}Mmax,mot=${f(mY.Mmax,2)} N·m`);
  T(583, () => `Pvârf=Mmax Ωmot=${f(D.Mmax_Y,3)}·${f(V.Omega_Y,1)}=${fi(D.Pvarf_Y)} W`);
  T(588, () => rat(V.Jext_X, 1.13));
  T(590, () => X.tip === 'CR' ? rat(V.Jext_X, 2.65) : rat(V.Jext_X, mX.tip === 'SM-10-100' ? mX['Jr_1e-4'] : 2.65));
  T(592, () => X.tip === 'CR' ? rat(V.Jext_X, mX['Jr_1e-4']) : rat(V.Jext_X, mX.tip === 'SM-10-100' ? 3.6 : mX['Jr_1e-4']));
  T(595, () => rat(V.Jext_X_gol, mX['Jr_1e-4']));
  T(598, () => `M_{ech}/M_{N} = {${f(D.Mech_X,3)}/${f(mX.MN,2)}} = ${f(D.Mech_X/mX.MN,2)}`);
  T(601, () => `1,2 Mmax=1,2·${f(D.Mmax_X,3)}=${f(1.2*D.Mmax_X,2)} N·m${1.2*D.Mmax_X<=mX.Mmax?"≤":">"}Mmax,mot=${f(mX.Mmax,2)} N·m`);
  T(604, () => `Pvârf=Mmax Ωmot=${f(D.Mmax_X,3)}·${f(V.Omega_X,1)}=${fi(D.Pvarf_X)} W`);
  T(608, () => `Mout,echMN=${f(X.Mout_ech,1)}18=${f(X.Mout_ech/18,2)}`);
  T(610, () => `1,2 MoutMmax=${f(X.Mout_peak_12,1)}30=${f(X.Mout_peak_12/30,2)}`);

  // ---------- §3.4 energy ----------
  const Om2Z = V.Omega_Z/2;
  T(616, () => `E=∑Mi Ωi ti=${f(Math.max(0,D.Z[3].M),3)}·${f(Om2Z,1)}·${f(V.ti_Z,4)}+${f(Math.max(0,D.Z[4].M),3)}·${f(V.Omega_Z,1)}·${f(V.ti_Z,4)}+${f(Math.max(0,D.Z[5].M),3)}·${f(Om2Z,1)}·${f(V.ti_Z,4)}=${f(D.E_rid_piesa,2)} J`);
  T(618, () => `E=∑Mi Ωi ti=${f(Math.max(0,D.Z[9].M),3)}·${f(Om2Z,1)}·${f(V.ti_Z,4)}+${f(Math.max(0,D.Z[10].M),3)}·${f(V.Omega_Z,1)}·${f(V.ti_Z,4)}+${f(Math.max(0,D.Z[11].M),3)}·${f(Om2Z,1)}·${f(V.ti_Z,4)}=${f(D.E_rid_gol,2)} J`);
  T(621, () => `Pmed=∑ETc=${f(D.E_Z,2)}${fN(V.Tc,4)}=${f(D.Pmed_Z,2)} W`);
  T(628, () => `Pinst=∑PN=${f(mZ.PN_kW,2)}+${f(mY.PN_kW,2)}+${f(mX.PN_kW,2)}=${f(V.Pinst,2)} kW`);
  T(631, () => `I=MholdkM=${f(D.Mhold_p,3)}${f(mZ.kM,2)}=${f(V.I_hold_Z,1)} A`);
  T(634, () => `{P_{inst}/P_{med}} = {${fi(V.Pinst_W)}/${f(V.Pmed_tot,2)}} = ${f(V.rap_Pinst_Pmed,2)}`);
  T(640, () => `nmot600=${fi(X.nmot)}600=${f(X.nmot/600,1)} ori`);

  // ---------- §4 ----------
  const cur = (ids, Mech, Mmax, kM) => {
    T(ids.e, () => `Iech=MechkM=${f(Mech,3)}${f(kM,2)}=${f(Mech/kM,2)} A`);
    T(ids.v, () => `Iv=MmaxkM=${f(Mmax,3)}${f(kM,2)}=${f(Mmax/kM,2)} A`);
    T(ids.b, () => `1,2 Iv=1,2·${f(Mmax/kM,2)}=${f(1.2*Mmax/kM,2)} A`);
  };
  cur({ e: 645, v: 647, b: 649 }, D.Mech_Z, D.Mmax_Z, mZ.kM);
  cur({ e: 652, v: 654, b: 656 }, D.Mech_Y, D.Mmax_Y, mY.kM);
  cur({ e: 659, v: 661, b: 663 }, D.Mech_X, D.Mmax_X, mX.kM);
  T(666, () => (Y.tip === 'SB' || X.tip === 'CR')
    ? `kM Imax=${f(mZ.kM,2)}·${fi(V.conv_ales_Z.Imax)}=${f(V.kM_Imax_Z,2)} N·m`
    : `kM Imax=${f(mX.kM,2)}·${fi(V.conv_ales.Imax)}=${f(V.kM_Imax_X,2)} N·m`);
  T(671, () => `Egen=FG hZ+12 m vmax2=${f(V.FG_piesa,1)}·${fN(inp.hZ)}+12·${fN(V.mSZ_piesa)}·${f(kZ.vmax,3)}2=${f(V.Egen_Z_piesa,2)} J`);
  T(674, () => `Egen=FG hZ+12 m vmax2=${f(V.FG_gol,1)}·${fN(inp.hZ)}+12·${fN(V.mSZ_gol)}·${f(kZ.vmax,3)}2=${f(V.Egen_Z_gol,2)} J`);
  T(677, () => `∑Egen=${f(V.Egen_Z_piesa,2)}+${f(V.Egen_Z_gol,2)}=${f(V.Egen_Z_tot,2)} J`);
  T(680, () => `Pgen,max=FG vmax=${f(V.FG_piesa,1)}·${f(kZ.vmax,3)}=${fi(V.Pgen_max_Z)} W`);
  T(683, () => `R≤Udc2Pgen,max=${fi(V.conv_ales.Udc)}2${fi(V.Pgen_max_Z)}=${fi(Math.floor(V.conv_ales.Udc**2/V.Pgen_max_Z))} Ω`);
  T(686, () => `E = {1/2} m_{ΣX} v_{max}^2 = {1/2}·${fN(V.mSX_piesa)}·${f(kX.vmax,3)}^2 = ${f(V.Ekin_X,2)} J`);
  T(689, () => `E = {1/2} m_{ΣY} v_{max}^2 = {1/2}·${fN(V.mSY_piesa)}·${f(kY.vmax,3)}^2 = ${f(V.Ekin_Y,2)} J`);
  T(692, () => `∑E=${f(V.Egen_Z_tot,2)}+2·${f(V.Ekin_X,2)}+2·${f(V.Ekin_Y,2)}=${f(V.Ebr_tot,2)} J`);
  T(695, () => `P_{br,med} = {∑E/T_{c}} = {${f(V.Ebr_tot,2)}/${fN(V.Tc,4)}} = ${fi(V.Pbr_med)} W`);
  T(698, () => `P=Fdin-Ff vmax=${f(V.FdinX_piesa,1)}-${f(V.FfX_piesa,1)}·${f(kX.vmax,3)}=${fi(V.Pbr_X)} W`);
  T(703, () => `Δs5=${fN(inp.ds)}5=${f(inp.ds/5,2)} mm`);
  T(706, () => `Δsrez=P220=161${TH}048${TH}576=${m10(V.dsr_Z,1,-5)} mm`);
  T(709, () => Y.tip === 'SB'
    ? `Δs_{Y} = {${Y.P}/2^{20}} = ${f(V.dsr_Y*1e5,3)}·10^{-5} mm,   Δs_{X} = {${f(V.depl_rot_X,3)}/2^{20}} = ${f(V.dsr_X*1e5,3)}·10^{-5} mm`
    : `Δsrez=π dp/i220=π·${f(Y.dp, 2)}/${Math.min(Y.i, X.i)}1${TH}048${TH}576=${m10(V.dsr_XY,1,-5)} mm`);
  T(713, () => {
    if (X.tip === 'CD') return `Fc=${f(V.Fmax_X,1)}${m10(X.belt[V.belt_ales].c_mid,2,6)}=${f(V.alung_X_mm,2)} mm (X)`;
    const A = Math.PI * Math.pow(Y.surub.dr / 2000, 2);            // m²
    const dlt = V.Fmax_Y * Y.L / (2.1e11 * A) * 1000;              // mm
    return `δ = {F·L/E·A} = {${f(V.Fmax_Y,1)}·${f(Y.L,2)}/2,1·10^{11}·${f(A/1e-4,1)}·10^{-4}} = ${f(dlt,3)} mm (Y)`;
  });
  T(715, () => {
    if (Y.tip === 'CD') return `Fc=${f(V.Fmax_Y,1)}${m10(Y.belt[V.belt_ales].c_mid,2,6)}=${f(V.alung_Y_mm,2)} mm (Y)`;
    if (Y.tip !== 'SB') return `Fc=${f(V.Fmax_Y,1)}${m10(Y.belt[V.belt_ales].c_mid,2,6)}=${f(V.alung_Y_mm,2)} mm (Y)`;
    const A = Math.PI * Math.pow(V.surub.dr / 2000, 2);            // m²
    const dlt = V.Fmax_Z * V.L_surub / (2.1e11 * A) * 1000;        // mm
    return `δ = {F·L/E·A} = {${f(V.Fmax_Z,1)}·${f(V.L_surub,2)}/2,1·10^{11}·${f(A/1e-4,2)}·10^{-4}} = ${f(dlt,3)} mm (Z)`;
  });
  T(720, () => `S=Pinstηcosφ·0,7=${f(V.Pinst,2)}0,85·0,9·0,7=${f(V.S_aparent/1e3,1)} kVA`);
  T(723, () => inp.U_retea === 230
    ? `I = {S/U} = {${fi(V.S_aparent)}/${inp.U_retea}} = ${f(V.I_linie,1)} A`
    : `I = {S/√{3} U} = {${fi(V.S_aparent)}/√{3}·${inp.U_retea}} = ${f(V.I_linie,1)} A`);

  // ---------- §5 ----------
  T(732, () => `vmax=3S2t=3·${fN(inp.SY)}2·${fN(inp.tX)}=${f(V.vmax_Y_sync,2)} m/s`);
  T(734, () => `a=9S2t2=9·${fN(inp.SY)}2·${fN(inp.tX)}2=${f(V.a_Y_sync,2)} m/s2`);
  T(747, () => `s_{fr} = {v_{max}^2/2a} = {${f(kZ.vmax,3)}^2/2·${f(kZ.a,V.beltStudy?4:2)}} = ${f(V.sfr_Z,V.beltStudy?4:2)} m`);
  T(749, () => `s_{fr} = {v_{max}^2/2a} = {${f(kY.vmax,3)}^2/2·${f(kY.a,V.beltStudy?4:2)}} = ${f(V.sfr_Y,V.beltStudy?4:2)} m`);
  T(751, () => `s_{fr} = {v_{max}^2/2a} = {${f(kX.vmax,3)}^2/2·${f(kX.a,V.beltStudy?4:2)}} = ${f(V.sfr_X,V.beltStudy?4:2)} m`);
  T(754, () => `kM Imax=${f(mX.kM,2)}·${fi(X.tip === 'CR' ? V.conv_ales_X.Imax : V.conv_ales.Imax)}=${f(V.kM_Imax_X,2)} N·m`);
  T(756, () => `a_{qs} = min(${fN(inp.aadm)} ; {${f(V.Mstop_X,3)}·${f(X.rred*1000,3)}·10^{-3}/${f(D.JS_X*1e4,2)}·10^{-4}}) = ${f(V.aqs_X,2)} m/s2`);
  T(759, () => `s_{fr} = {v_{max}^2/2 a_{qs}} = {${f(kX.vmax,3)}^2/2·${f(V.aqs_X,V.beltStudy?4:1)}} = ${f(V.sfr_qs_X,V.beltStudy?4:2)} m`);
  T(762, () => `sfr+0,03=${f(V.sfr_qs_X,V.beltStudy?4:2)}+0,03=${f(V.marja_X,V.beltStudy?4:2)} m`);
  T(768, () => `kM Imax=${f(mX.kM,2)}·${fi(X.tip === 'CR' ? V.conv_ales_X.Imax : V.conv_ales.Imax)}=${f(V.kM_Imax_X,2)} N·m`);
  T(771, () => `{k_{M} I_{max}/M_{max}} = {${f(V.kM_Imax_X,2)}/${f(D.Mmax_X,3)}} = ${f(V.kM_Imax_X/D.Mmax_X,1)}`);
  T(773, () => `{k_{M} I_{max}/M_{max}} = {${f(V.kM_Imax_Y,2)}/${f(D.Mmax_Y,3)}} = ${f(V.kM_Imax_Y/D.Mmax_Y,1)}`);
  T(776, () => `1,5 Mmax=1,5·${f(D.Mmax_Z,3)}=${f(V.lim_Z,3)} N·m`);
  T(778, () => `1,5 Mmax=1,5·${f(D.Mmax_Y,3)}=${f(V.lim_Y,3)} N·m`);
  T(780, () => `1,5 Mmax=1,5·${f(D.Mmax_X,3)}=${f(V.lim_X,3)} N·m`);
  T(783, () => `Mout=1,5 Mmax·i ηred=${f(V.lim_X,3)}·${X.i}·${f(X.eta_red,2)}=${f(V.Mout_lim_X,1)} N·m`);
  T(786, () => `1,3 Mhold=1,3·${f(D.Mhold_p,3)}=${f(V.test_fruna,2)} N·m`);
  T(789, () => `Mhold=FG rredη=${f(V.FG_piesa,1)}·${f(V.rred_Z*1000,3)}·10-3${f(V.surub.eta,2)}=${f(D.Mhold_p,2)} N·m`);
  T(794, () => `E = {1/2} m_{ΣX} v_{max}^2 = {1/2}·${fN(V.mSX_piesa)}·${f(kX.vmax,3)}^2 = ${f(V.Ekin_X,2)} J`);
  T(797, () => `n=60 vP=60·0,25${f(V.surub.P/1000,3)}=${fN(V.SLS_n_Z,3)} rot/min`);
  if (Y.tip === 'SB') {
    // v15: Y screw SLS (motor speed = screw speed, i = 1)
    T(800, () => `n_{mot} = {60·v_{SLS}/P} = {60·0,25/${f(Y.P / 1000, 3)}} = ${fi(V.SLS_nmot)} rot/min`);
    T(802, () => `nmot=nr i=${f(V.SLS_nr_X, 1)}·${X.i}=${fi(V.SLS_nmot_X)} rot/min`);
  } else {
    T(800, () => `nr=60 vπ dp=60·0,25π·${f(Y.dp_m, 5)}=${f(60 * 0.25 / (Math.PI * Y.dp_m), 1)} rot/min`);
    T(802, () => `nmot=nr i=${f(V.SLS_nr_X, 1)}·${X.i}=${fi(V.SLS_nmot_X)} rot/min`);
  }
  T(811, () => `a = {9S/2t^2} = {9·${fN(inp.SX)}/2·${f(V.tX_whatif,2)}^2} = ${f(V.a_whatif,1)} m/s2`);
  T(814, () => `a = {9S/2t^2} = {9·${fN(inp.SX)}/2·${f(V.tX_fez,1)}^2} = ${f(V.a_fez,2)} m/s2`);

  require('./report_math')(V,T);
  return t;
}

module.exports = { build, f, fN, fi, m10, TH, NB, pp };
