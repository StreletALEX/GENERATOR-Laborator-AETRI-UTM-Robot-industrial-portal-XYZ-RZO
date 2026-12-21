// Structured OMML fields keep digits in their own numerator, denominator or exponent.
const {fmt:f,selection}=require('./report');
module.exports=function(v,set){
 const {inp:p,axX:x,axY:y,surub:z,D}=v;
 const rp=v.beltStudy.reducer;
 const sci=n=>{const e=Math.floor(Math.log10(n));return `${f(n/10**e,3)}·10^{${e}}`};
 set(44,`N = {3600/T_{c}} = {3600/${f(v.Tc,5)}} ≈ ${f(v.N_cicluri,0)} cicluri/h`);
 for(const [i,a] of [...'ZYX'].entries()){
  const k=v['kin'+a],m=v['mot'+a],r=[v.rred_Z,y.rred,x.rred][i],n=[v.ns,y.nmot,x.nmot][i];
  set(59+13*i,`t_{a} = {t/3} = {${f(p['t'+a],5)}/3} = ${f(p['t'+a]/3,3)} s`);
  set(416+2*i,`ε_{mot} = {a/r_{red}} = {${f(k.a,3)}/${f(r*1000,4)}·10^{-3}} = ${f(v['eps_'+a],0)} rad/s2`);
  set(423+2*i,`Ω_{mot} = {2π·n_{mot}/60} = {2π·${f(n,0)}/60} = ${f(v['Omega_'+a],1)} rad/s`);
  const e=D['Mech_'+a];
  set([548,577,598][i],`{M_{ech}/M_{N}} = {${f(e,3)}/${f(m.MN)}} = ${f(e/m.MN)}`);
  for(const [j,label] of ['ech','max'].entries()){
   const value=D['M'+label+'_'+a];
   set(645+7*i+2*j,`I_{${j?'v':'ech'}} = {M_{${label}}/k_{M}} = {${f(value,3)}/${f(m.kM)}} = ${f(value/m.kM)} A`);
  }
 }
 set(224,`n_{cr} = {f_{n}·d_{r}/L_{c}^2}·10^7 = {18,9·${f(z.dr)}/${f(v.Lc_mm)}^2}·10^7 = ${f(v.ncr,0)} rot/min`);
 set(230,`F_{k} = {f_{k}·d_{r}^4/L_{c}^2}·10^4 = {20,4·${f(z.dr)}^4/${f(v.Lc_mm)}^2}·10^4 = ${f(v.Fk,0)} N`);
 set(247,`L_{10} = \\left({C_{a}/F_{m}}\\right)^3·10^6 = \\left({${z.Ca}/${f(v.Fm_Z,2)}}\\right)^3·10^6 = ${sci(v.L10_Z)} rotații`);
 set(249,`L_{10h} = {L_{10}/60·n_{m}} = {${sci(v.L10_Z)}/60·${f(v.nm_Z,2)}} = ${sci(v.L10h_Z)} h`);
 set(369,`M_{out,ech} = √{{∑M_{out,i}^2·t_{i}/T_{c}}} = √{{${f(x.ti,4)}·\\left(${x.Mout_faze.map(n=>f(Math.abs(n))+'^2').join('+')}\\right)/${f(v.Tc,5)}}} = ${f(x.Mout_ech)} N·m`);
 set(373,`1,3·F_{max} = 1,3·${f(v.Fmax_X)} ≈ ${f(x.F_belt_min,1)} N`);
 const allowance=f(2*x.L1_end,5);
 set(381,`L_{1} = L_{2} = {S+${allowance}/2} = {${f(p.SX,5)}+${allowance}/2} = ${f(x.L_mij,5)} m`);
 const chosen=x.belt[x.belt_ales];
 for(const [id,b,end] of [[376,chosen,true],[384,x.belt[x.trial],false],[389,chosen,false]]){
  if(!b)continue;
  const c=f((end?b.c_capat:b.c_mid)/1e6,4),freq=end?b.fe_capat:b.fe_mid;
  set(id,`c = c_{sp}·\\left({1/L_{1}}+{1/L_{2}}\\right) = ${f(b.csp,4)}·10^6·\\left({1/${f(end?x.L1_end:x.L_mij,5)}}+{1/${f(end?x.L2_end:x.L_mij,5)}}\\right) = ${c}·10^6 N/m`);
  set(id+2,`f_{e} = {1/2π}·√{{${c}·10^6/${f(x.m_piesa,4)}}} = ${f(freq)} Hz`);
 }
 set(407,`{J_{tr}+J_{c}/i^2} = {\\left(${[x.Jroti,x.Jcurea,x.Jc].map(n=>f(n*1e4,2)).join('+')}\\right)·10^{-4}/${x.i}^2} = ${f(x.Jtr_plus_Jc_i2*1e4,4)}·10^{-4} kg·m2`);
 for(const [id,label,F,M] of [[467,'F',v.F_Z.rid_piesa_acc,D.Z[3].MF],[483,'hold,p',v.FG_piesa,D.Mhold_p],[485,'hold,g',v.FG_gol,D.Mhold_g],[789,'hold',v.FG_piesa,D.Mhold_p]]){
  set(id,`M_{${label}} = {${id===467?'F':'F_{G}'}·r_{red}/η} = {${f(F,2)}·${f(v.rred_Z*1000,4)}·10^{-3}/${f(z.eta)}} = ${f(M,3)} N·m`);
 }
 for(const [id,a,eta] of [[525,'Z',z.eta],[529,'X',x.eta]]){
  const F=v['Fmax_'+a],u=v['kin'+a].vmax;
  set(id,`P = {F_{max}·v_{max}/η} = {${f(F)}·${f(u,4)}/${f(eta,5)}} = ${f(F*u/eta,0)} W`);
 }
 set(535,`1,5·M_{hold} = 1,5·${f(D.Mhold_p,4)} ≈ ${f(1.5*D.Mhold_p,3)} N·m`);
 selection(v,'Z').forEach(({m,rap},i)=>set(538+i*2,`{J_{ext}/J_{r}} = {${f(v.Jext_Z*1e4,4)}/${f(m['Jr_1e-4'],4)}} = ${f(rap,m.tip===v.motZ.tip?2:3)}`));
 set(608,`{M_{out,ech}/M_{N}} = {${f(x.Mout_ech)}/${rp.MN}} = ${f(x.Mout_ech/rp.MN)}`);
 set(610,`{1,2·M_{out}/M_{max}} = {${f(x.Mout_peak_12)}/${rp.Mmax}} = ${f(x.Mout_peak_12/rp.Mmax)}`);
 set(621,`P_{med} = {∑E/T_{c}} = {${f(D.E_Z)}/${f(v.Tc,5)}} = ${f(D.Pmed_Z)} W`);
 set(631,`I = {M_{hold}/k_{M}} = {${f(D.Mhold_p,3)}/${f(v.motZ.kM)}} = ${f(D.Mhold_p/v.motZ.kM)} A`);
 for(const [i,key] of ['piesa','gol'].entries())set(671+3*i,`E_{gen} = F_{G}·h_{Z}+{1/2}·m·v_{max}^2 = ${f(v['FG_'+key])}·${f(p.hZ,5)}+{1/2}·${f(v['mSZ_'+key])}·${f(v.kinZ.vmax,4)}^2 = ${f(v['Egen_Z_'+key])} J`);
 set(680,`P_{gen,max} = F_{G}·v_{max} = ${f(v.FG_piesa)}·${f(v.kinZ.vmax,5)} ≈ ${f(v.Pgen_max_Z)} W`);
 set(703,`{Δs/5} = {${f(p.ds,6)}/5} = ${f(v.beltStudy.scale,7)} mm`);
 set(720,`S = {P_{inst}/η·cosφ}·0,7 = {${f(v.Pinst,4)}/0,85·0,9}·0,7 ≈ ${f(v.S_aparent/1000,3)} kVA`);
 set(786,`1,3·M_{hold} = 1,3·${f(D.Mhold_p,4)} ≈ ${f(v.test_fruna,3)} N·m`);

 const q=v.beltStudy.stops.X;
 set(756,`a_{qs,X} = min(${f(q.cap,5)} ; {${f(q.limit,5)}·${f(x.rred*1000,5)}·10^{-3}/${f(q.J*1e4,4)}·10^{-4}}) ≈ ${f(q.acc,5)} m/s2`);
 set(640,`M_{lim,X} = min(${f(v.motX.Mmax)} ; ${f(v.motX.Imax*v.motX.kM,3)} ; ${f(v.kM_Imax_X,3)}) = ${f(Math.min(v.motX.Mmax,v.motX.Imax*v.motX.kM,v.kM_Imax_X),3)} ${Math.min(v.motX.Mmax,v.motX.Imax*v.motX.kM,v.kM_Imax_X)>=1.2*D.Mmax_X?'≥':'<'} 1,2·M_{max,X} ≈ ${f(1.2*D.Mmax_X,3)} N·m`);
 for(const [i,a] of [...'ZYX'].entries()){
  const peak=D['Mmax_'+a]/v['mot'+a].kM;
  set(649+7*i,`1,2·I_{v} ≈ 1,2·${f(peak,5)} ≈ ${f(1.2*peak)} A`);
 }
 set(677,`∑E_{gen} ≈ ${f(v.Egen_Z_piesa,4)}+${f(v.Egen_Z_gol,4)} ≈ ${f(v.Egen_Z_tot)} J`);
 set(692,`∑E ≈ ${f(v.Egen_Z_tot,4)}+2·${f(v.Ekin_X,4)}+2·${f(v.Ekin_Y,4)} ≈ ${f(v.Ebr_tot)} J`);
};
