const {fmt:f,drive}=require('./report');
module.exports=function(v){
 const {axX:X,axY:Y,inp:p,surub:z}=v;
 const axes=['Z','Y','X'];
 const list=fn=>axes.map(a=>a+' — '+fn(a)).join(', ');
 const converters=list(a=>v['conv_ales_'+a].tip);
 const part=(a,A)=>A.tip==='SB'?['șurub cu bile, piuliță și lagăre '+a,A.surub.tip,`L = ${f(A.L*1000)} mm`,'1']:A.tip==='CR'?['pinion și cremalieră '+a,A.pinion,`dp = ${A.dp_mm} mm, Ft adm = ${A.Ft_adm} N`,'1 set']:['curea și roți dințate '+a,A.belt_ales,`z = ${A.z_ales}, L ≈ ${f(2*A.span+Math.PI*A.dp_m)} m`,'1 set'];
 const reductions=[['X',X],['Y',Y]].filter(([,A])=>A.tip!=='SB');
 const rp=reductions.map(([a,A])=>a+' — RP-060'+((a==='Y'&&v.mixedStudy?v.mixedStudy.reduced:A.ds_joc_std>p.ds)?'-R':'')+', i = '+A.i).join(', ');
 const rows=[
 ['reductoare planetare',rp,'18/30 N·m',String(reductions.length)],
 part('X',X),part('Y',Y),part('Z',{tip:'SB',surub:z,L:v.L_surub}),
 v.beltStudy&&!v.mcw?['riglă liniară X','reacție de poziție','rezoluție ≤ '+f(v.beltStudy.scale,4)+' mm','1']:['contragreutate cu rolă și cablu','α = '+f(p.alpha),f(v.mcw)+' kg',v.mcw?'1':'0'],
 ['cuple elastice','X, Y, Z','cu burduf','3'],
 ['modul de rețea cu filtru EMC',v.alim_txt,f(v.modul_retea_kW)+' kW','1'],
 ['servoconvertoare',converters,'EtherCAT, STO','3'],
 v.beltStudy&&v.mcw?['riglă liniară X','reacție de poziție','rezoluție ≤ '+f(v.beltStudy.scale,4)+' mm','1']:['encodere absolute integrate','EA-20-12','20 biți pe rotație','3'],
 ['tampoane mecanice de capăt','X, Y, Z','dimensionare după energia reziduală','6']
 ].map((r,i)=>[String(i+4),...r]);
 const catalog=[['Componenta','Date de catalog'],...axes.map(a=>{
 const m=v['mot'+a];
 return [a+' — '+m.tip,`${f(m.PN_kW)} kW, ${m.nN} rot/min, MN ${f(m.MN)} N·m, Mmax ${f(m.Mmax)} N·m, IN ${f(m.IN)} A, Imax ${f(m.Imax)} A, kM ${f(m.kM)} N·m/A, Jr ${f(m['Jr_1e-4'],3)}·10⁻⁴ kg·m²`+(a==='Z'?`, frână ${f(m.Mfr)} N·m, Jfr ${f(m['Jfr_1e-4'],3)}·10⁻⁴ kg·m²`:'')];
 }),[rp,'MN 18 N·m, Mmax 30 N·m, nin,max 6000 rot/min. '+reductions.map(([a,A])=>a+' — η '+f(A.eta_red)+', joc '+f((a==='Y'&&v.mixedStudy?v.mixedStudy.reduced:A.ds_joc_std>p.ds)?A.rp_joc_R:A.rp_joc_std)+' arcmin').join(', ')],
 ['Șuruburi cu bile',[z,...(Y.tip==='SB'?[Y.surub]:[])].map((s,i)=>`${'ZY'[i]} — ${s.tip}, dr ${f(s.dr)} mm, Ca ${s.Ca} N, C0a ${s.C0a} N, η ${f(s.eta)}`).join('. ')],
 ['Transmisii orizontale',['X','Y'].map(a=>a+' — '+drive(v,a)).join('. ')],
 ['Servoconvertoare',list(a=>{const d=v['conv_ales_'+a];return `${d.tip}, ${d.IN}/${d.Imax} A, ${d.Udc} V, ${d.Pbr_W} W, Rmin ${d.Rmin_ohm} Ω`})]];
 if(v.mixedStudy){
  const b=v.mixedStudy, c=Y.belt[Y.belt_ales];
  rows[1][3]+=', L utilă = '+f(b.rack)+' m';
  if(b.linear)catalog[6][1]+=' Riglă liniară pe Y, rezoluție ≤ '+f(b.scale,5)+' mm.';
  catalog[5][1]+='. L / Lc = '+f(v.L_surub*1000)+' / '+f(v.Lc*1000)+' mm.';
  catalog[6][1]+='. Pe Y, Fadm = '+c.Fadm+' N, cₛₚ = '+f(c.csp)+'·10⁶ N, '+f(c.mp)+' kg/m. Buclă ≈ '+f(b.loop,3)+' m. Pe X, lungime utilă '+f(b.rack)+' m.';
 }
 if(v.beltStudy){
  const stages=X.i_1t?'o treaptă':'două trepte',belt=X.belt[X.belt_ales];
  rows[0][1]='reductor planetar cu '+stages;
  rows[7][3]+=', rezistor intern '+[...new Set(axes.map(a=>v['conv_ales_'+a].Pbr_W))].join('/')+' W';
  catalog[4][1]+='. Execuție cu '+stages+' (A3).';
  catalog[5][1]+='. Lungimi L / Lc (mm) — Z '+f(v.L_surub*1000)+' / '+f(v.Lc*1000)+', Y '+f(Y.L*1000)+' / '+f(Y.Lc*1000)+'.';
  catalog[6][1]+='. Pe X, cₛₚ = '+f(belt.csp,4)+'·10⁶ N, '+f(belt.mp,5)+' kg/m (A6), buclă ≈ '+f(v.beltStudy.loop)+' m.';
  catalog[7][1]=catalog[7][1].replaceAll(' V, ',' V, rezistor intern ')+' (A8).';
 }
 return {rows,catalog};
};
