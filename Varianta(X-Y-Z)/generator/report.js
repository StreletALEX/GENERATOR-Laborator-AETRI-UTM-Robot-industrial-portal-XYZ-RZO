// Shared selection data for the formula, paragraph and table generators.
const fmt=(n,d=2)=>Number(n.toFixed(d)).toString().replace('.',',');
function selection(v,a){
  const m=v['mot'+a], list=v['cand'+a], k=list.findIndex(c=>c.m.tip===m.tip);
  const n=a==='Z'?2:3;
  return list.slice(Math.max(0,k-n+1),Math.max(n,k+1));
}
function drive(v,a){
  const x=v['ax'+a];
  if(a==='Z'||x.tip==='SB') return 'șurub cu bile '+(a==='Z'?v.surub:x.surub).tip+' cu antrenare directă';
  return (x.tip==='CR'?'cremalieră cu pinion '+x.pinion:'curea dințată '+x.belt_ales+' și roți cu '+x.z_ales+' de dinți')+' și reductor RP-060'+((a==='Y'&&v.mixedStudy?v.mixedStudy.reduced:x.ds_joc_std>v.inp.ds)?'-R':'')+' cu i = '+x.i;
}
function checks(v,a){
  const m=v['mot'+a], x=v['ax'+a], D=v.D, issues=[];
  const test=(ok,label)=>{if(!ok)issues.push(label)};
  test(v['kin'+a].a<=v.inp.aadm+1e-9,'accelerația');
  test(D['Mech_'+a]<=v.kamb*m.MN,'încălzirea');
  test(1.2*D['Mmax_'+a]<=m.Mmax,'cuplul de vârf');
  test((a==='Z'?v.ns:x.nmot)<=m.nN,'turația motorului');
  test(v['Jext_'+a]/(m['Jr_1e-4']*1e-4)<=10,'raportul recomandat al inerțiilor');
  test(v['dsr_'+a]<=v.inp.ds/5,'rezoluția');
  if(a==='Z'||x.tip==='SB'){
    const b=a==='Z'?v:x;
    test(b.ns<=v.n_lim && b.ns<=b.ncr_adm && b.d0n<=70000,'turația admisă a șurubului');
    test(v['Fmax_'+a]<=Math.min(b.Fk_adm,b.C0a_adm),'sarcina axială');
    test((a==='Z'?v.L10h_Z:b.L10h)>=v.inp.Lh,'durabilitatea');
    if(a==='Z')test(m.Mfr>=1.5*D.Mhold_p,'frâna');
  }else{
    test(x.Mout_peak_12<=30 && x.Mout_ech<=18 && x.nmot<=6000,'reductorul');
    test(v['Mout_lim_'+a]<=30,'limita de cuplu a reductorului');
    test(x.ds_joc_R<=v.inp.ds,'jocul');
    if(x.tip==='CD'){
      const b=x.belt[x.belt_ales];
      test(b.Fadm>=x.F_belt_min,'rezistența curelei');
      test(b.fe_mid>=15,'frecvența proprie a curelei');
    }else test(x.F_13<=x.Ft_adm,'forța pe dinți');
  }
  return issues;
}
function cycle(v){
  const p=v.inp, target=v.Tc*.7, t=target/2-2*p.tZ-p.tp;
  const axes=['X','Y'].map(a=>{
    const s=p['S'+a], x=v['ax'+a];
    return {a,s,acc:t>0?4.5*s/t**2:Infinity,rpm:t>0?45*s/(Math.PI*x.rred*t):Infinity,
      min:Math.max(v['kin'+a].tmin,45*s/(Math.PI*x.rred*v['mot'+a].nN))};
  });
  return {t,target,axes};
}
module.exports={fmt,selection,drive,checks,cycle};
