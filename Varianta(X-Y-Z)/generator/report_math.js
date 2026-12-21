const {selection,cycle,fmt:f}=require('./report');
module.exports=function formulas(v,T){
 const {inp:p,axX:X,axY:Y,surub:z,D}=v;
 const set=(id,s)=>T(id,()=>s);
 const r=v.rred_Z, mm=r*1000, eta=z.eta;
 set(144,`ΔF_{G} = F_{G,p}−F_{G,g} = ${f(v.FG_piesa)}−${f(v.FG_gol)} = ${f(p.mp*9.81)} N`);
 set(207,`P_{min} = {60000·v_{max}/n_{lim}} = {60000·${f(v.kinZ.vmax,5)}/${v.n_lim}} = ${f(60000*v.kinZ.vmax/v.n_lim,3)} mm`);
 for(const [x,id] of [[X,384],[Y,310]]) if(x.tip==='CD'&&!x.trial){
   const b=x.belt[x.belt_ales];
   for(const j of [1,2]) set(id+2*(j-1),`c_{${j}} = {c_{sp}/L_{${j}}} = {${f(b.csp,3)}·10^6/${f(x.L_mij,4)}} = ${f(b.c_mid/2e6,3)}·10^6 N/m`);
 }
 set(209,`n_{s} = {60·v_{max}/P} = {60·${f(v.kinZ.vmax,5)}/${f(z.P/1000,3)}} = ${f(v.ns,0)} rot/min`);
 set(212,`r_{red} = {P/2π} = {${f(z.P/1000,3)}/2π} = ${f(mm,4)}·10^{-3} m`);
 set(235,`{C_{0a}/2} = {${z.C0a}/2} = ${z.C0a/2} N`);
 set(495,`M_{fr,min} = 1,5·M_{hold,p} = 1,5·${f(D.Mhold_p,4)} = ${f(1.5*D.Mhold_p,3)} N·m`);
 for(const [a,ids] of [['Z',[538,540]],['Y',[567,569,571]],['X',[588,590,592]]]){
  selection(v,a).forEach(({m,rap},i)=>set(ids[i],`{J_{ext}/J_{r}} = {${f(v['Jext_'+a]*1e4,3)}/${f(m['Jr_1e-4'],3)}} = ${f(rap,2)}`));
 }
 if(Y.tip==='SB'){
  set(334,`J_{tr} = J_{s}+J_{c} = (${f(Y.Js*1e4,3)}+${f(Y.Jc*1e4,2)})·10^{-4} = ${f(Y.Jtrans*1e4,3)}·10^{-4} kg·m2`);
  set(336,`J_{m} = m_{ΣY}·r_{red}^2 = ${f(v.mSY_piesa)}·(${f(Y.rred*1000,4)}·10^{-3})^2 = ${f(Y.mr2_piesa*1e4,2)}·10^{-4} kg·m2`);
  set(292,`n_{rez} = 0,8·n_{cr}−n_{s} = ${f(Y.ncr_adm)}−${f(Y.ns)} = ${f(Y.ncr_adm-Y.ns)} rot/min`);
 }else set(272,`n_{lim}−n_{mot} = ${v.n_lim}−${f(Y.nmot)} = ${f(v.n_lim-Y.nmot)} rot/min`);
 if(X.tip==='CR')set(353,`n_{lim}−n_{mot} = ${v.n_lim}−${f(X.nmot)} = ${f(v.n_lim-X.nmot)} rot/min`);
 for(const [a,A,id] of [['X',X,506],['Y',Y,499]]){
  set(id,`M_{F} = {F·r_{red}/η} = {${f(v['Fmax_'+a],2)}·${f(A.rred*1000,4)}·10^{-3}/${f(A.eta,5)}} = ${f(D[a][0].MF,3)} N·m`);
 }
 set(640,`ΔM_{X} = M_{max,mot}−1,2·M_{max,X} = ${f(v.motX.Mmax)}−1,2·${f(D.Mmax_X,3)} = ${f(v.motX.Mmax-1.2*D.Mmax_X,3)} N·m`);
 set(666,`k_{M}·I_{max} = ${f(v.motZ.kM)}·${f(v.conv_ales_Z.Imax)} = ${f(v.kM_Imax_Z)} N·m`);
 set(706,`Δs_{Z} = {${z.P}/2^{20}} = ${f(v.dsr_Z*1e5,3)}·10^{-5} mm`);
 set(709,['Y','X'].map(a=>`Δs_{${a}} = {${f(v['depl_rot_'+a],4)}/2^{20}} = ${f(v['dsr_'+a]*1e5,3)}·10^{-5} mm`).join(' ,  '));
 for(const [a,A,id] of [['X',X,713],['Y',Y,715]]){
  const F=v['Fmax_'+a];
  if(A.tip==='CR')set(id,`Δs_{joc,X} = {${A.ds_joc_std<=p.ds?A.rp_joc_std:A.rp_joc_R}·π·${A.dp}/21600} = ${f(A.ds_joc_std<=p.ds?A.ds_joc_std:A.ds_joc_R,4)} mm`);
  else if(A.tip==='CD'){
   const c=A.belt[A.belt_ales].c_mid;
   set(id,`δ_{${a}} = {F/c} = {${f(F,2)}·1000/${f(c,1)}} = ${f(F*1000/c,4)} mm`);
  }else{
   const area=Math.PI*(A.surub.dr/2)**2;
   set(id,`δ_{Y} = {F·L/E·A} = {${f(F)}·${f(A.L*1000)}/210000·${f(area)}} = ${f(F*A.L*1000/(210000*area),5)} mm`);
  }
 }
 set(732,`v_{max,Y} = {3·${f(p.SY)}/2·${f(p.tY)}} = ${f(v.kinY.vmax,3)} m/s`);
 set(734,`a_{Y} = {9·${f(p.SY)}/2·${f(p.tY)}^2} = ${f(v.kinY.a,3)} m/s2`);
 for(const id of [754,768])set(id,`k_{M}·I_{max} = ${f(v.motX.kM)}·${f(v.conv_ales_X.Imax)} = ${f(v.kM_Imax_X)} N·m`);
 for(const [id,a] of [[797,'Z'],[800,'Y'],[802,'X']]){
  const u=a==='Z'?z.P:v['depl_rot_'+a];
  set(id,`n_{${a}} = {60·250/${f(u,5)}} = ${f(15000/u,2)} rot/min`);
 }
 if(v.beltStudy){require('./belt_math')(v,set);
  if(v.F_Z.cob_piesa_frn>0)set(470,`M_{F} = {F·r_{red}/η} = {${f(v.F_Z.cob_piesa_frn,3)}·${f(v.rred_Z*1000,4)}·10^{-3}/${f(z.eta,4)}} = ${f(D.Z[8].MF,3)} N·m`);
  set(683,`R ≤ {U_{dc}^2/P_{gen,max}} = {${v.conv_ales.Udc}^2/${f(v.Pgen_guv,4)}} ≈ ${f(v.R_max,1)} Ω`);
  if(!v.Pbr_X)set(698,`P_{X} = max(0, (${f(v.FdinX_piesa,3)}−${f(v.FfX_piesa,3)})·${f(v.kinX.vmax,4)}) = 0 W`);
 }
 if(v.mixedStudy){
  const b=v.mixedStudy,q=b.stops.X;
  if(v.Pgen_guv>0)set(683,`R ≤ {U_{dc}^2/P_{gen,max}} = {${v.conv_ales_X.Udc}^2/${f(v.Pgen_guv,4)}} ≈ ${f(v.R_max,1)} Ω`);
  set(328,`m_{curea} = 2·L·m' = 2·${f(Y.span,5)}·${f(Y.mp_belt,5)} = ${f(Y.mcurea,5)} kg`);
  set(756,`a_{qs} = min(${f(q.cap,5)} ; {${f(q.limit,5)}·${f(X.rred*1000,5)}·10^{-3}/${f(D.JS_X*1e4,5)}·10^{-4}}) = ${f(q.acc,5)} m/s2`);
  set(759,`s_{fr} = {v_{max}^2/2·a_{qs}} = {${f(v.kinX.vmax,5)}^2/2·${f(q.acc,5)}} = ${f(q.distance,5)} m`);
  set(762,`s_{fr}+0,03 = ${f(q.distance,5)}+0,03 = ${f(q.need,5)} m`);
 }
 const {axes,t,target}=cycle(v);
 axes.forEach(({a,s,acc},j)=>set(j?814:811,t>0?`a_{${a}} = {9·${f(s)}/2·${f(t,5)}^2} = ${f(acc,3)} m/s2`:`t_{${a},min} = ${f(v['kin'+a].tmin,3)} s`));
};
