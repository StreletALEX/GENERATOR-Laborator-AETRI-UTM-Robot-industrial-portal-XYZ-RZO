// Supplemental checks for a rack on X and directly driven ball screws on Y/Z.
// All lengths in m unless named otherwise. The Word layer only formats these values.
const {checks,cycle,drive}=require('./report');
const axes=['Z','Y','X'];
const floor2=x=>Math.floor(x*100+1e-9)/100;
const ceil2=x=>Math.ceil(x*100-1e-9)/100;
function design(v,cat){
 const {inp:p,axX:x,axY:y,D}=v;
 const rp=cat.reductoare_RP.find(c=>c.tip==='RP-060');
 const bus=v.conv_ales_Z.Udc, z=v.surub;
 const modules=axes.map(a=>v['conv_ales_'+a]);
 const issues=[];
 const warn=(ok,s)=>{if(!ok)issues.push(s)};
 const stop={}, motor={};
 const h=Math.max(p.tX,p.tY);
 for(const a of axes){
  const m=v['mot'+a], c=v['conv_ales_'+a], k=v['kin'+a];
  const speed=a==='Z'?v.ns:v['ax'+a].nmot;
  const r=a==='Z'?v.rred_Z:v['ax'+a].rred;
  const J=D['JS_'+a], peak=D['Mmax_'+a], rms=D['Mech_'+a];
  const A=m.kM*c.Imax, limit=Math.min(A,m.Mmax);
  const base=a==='Z'?v:y;
  const screw=a==='Z'?z:y.surub;
  const axial=a==='X'?null:Math.min(base.Fk_adm,base.C0a_adm);
  const mech=a==='X'?Math.min(rp.Mmax,x.Ft_adm*x.dp_m/2)/(x.i*x.eta_red):axial*r*screw.eta;
  const torque=Math.min(limit,floor2(mech));
  const gravity=a==='Z'?Math.max(Math.abs(D.Mhold_p),Math.abs(D.Mhold_g)):0;
  const acc=(torque-gravity)*r/J;
  if(!(acc>0))throw Error('Axa '+a+': cuplu insuficient pentru oprirea de avarie. Revizuiți dimensionarea.');
  const distance=k.vmax**2/(2*acc), margin=distance+0.03;
  const free=a==='X'?null:((a==='Y'?y.L:v.L_surub)-(a==='Y'?p.SY:p.hZ))/2;
  const vmax=a==='X'?k.vmax:Math.sqrt(2*acc*Math.max(0,free-.03));
  const restricted=k.vmax>vmax+1e-10;
  const cap=restricted?Math.floor((vmax+1e-10)/.05)*.05:k.vmax;
  const used=cap**2/(2*acc)+.03;
  const normal=Math.min(A,1.5*peak,mech);
  const normalAcc=Math.min(p.aadm,(normal-gravity)*r/J);
  const ssTime=normalAcc>0?k.vmax/normalAcc:null;
  const out=a==='X'?torque*x.i*x.eta_red:null;
  stop[a]={J,r,speed:k.vmax,A,torque,mech,gravity,acc,distance,margin,free,vmax,cap,restricted,used,
   allowance:ceil2(margin),zone:cap**2/(2*k.a),slow:(k.vmax**2-cap**2)/(2*k.a),
   normal,normalAcc,ssTime,out,axial,
   force:a==='X'?null:torque*screw.eta/r,
   reverse:a==='X'?null:torque/(r*screw.eta),
   buckle:a==='X'?null:base.Fk_adm,stat:a==='X'?null:base.C0a_adm,
   elong:a==='X'?null:v['Fmax_'+a]*(a==='Y'?y.L:v.L_surub)*1000/(210000*Math.PI*(screw.dr/2)**2)};
  const ratio=v['Jext_'+a]/(m['Jr_1e-4']*1e-4);
  const smaller=v['cand'+a].filter(t=>t.m.PN_kW<m.PN_kW).at(-1);
  motor[a]={ratio,peak,rms,speed,normal,permitted:v.kamb*m.MN,load:rms/m.MN*100,hot:rms/(v.kamb*m.MN)*100,
   drive:drive(v,a),previous:smaller?{name:smaller.m.tip,ratio:smaller.rap}:null,
   faults:checks(v,a)};
  if(!c || c.IN<rms/m.kM || c.Imax<1.2*peak/m.kM || c.Pmotor_max_kW<m.PN_kW)motor[a].faults.push('convertorul');
  warn(ssTime!==null&&ssTime<1,'timpul SS1 pe '+a);
  warn(cap>0 && (!restricted || used<=free+1e-10),'spațiul de oprire pe '+a);
  warn(normal>=peak,'pragul de lucru pe '+a);
  if(motor[a].faults.length)issues.push(a+' ('+motor[a].faults.join(', ')+')');
 }
 warn(p.Tamb<=40,'temperatura depășește domeniul A1');
 warn(x.nmot<=v.n_lim,'plafonul de selecție pe X');
 warn(modules.every(c=>c.Udc===bus),'tensiunea magistralei comune');
 const U2=bus**2, pxy=Math.max(0,v.Pbr_X)+Math.max(0,v.Pbr_Y);
 const power=Math.max(pxy,v.Pgen_max_Z);
 const rmin=Math.max(...modules.map(c=>c.Rmin_ohm));
 const rmax=power>0?U2/power:null;
 const stock=[1000,910,820,750,680,620,560,510,470,430,390,360,330,300,270,240,220,200,180,160,150,130,120,110,100,91,82,75,68,62,56,51,47,43,39,36,33,30,27,24,22,20,18,16,15,13,12,11,10];
 const R=stock.find(c=>c>=rmin && (rmax===null||c<=rmax))||null;
 const rating=Math.max(100,Math.ceil(v.Pbr_med/50)*50);
 warn(R!==null,'rezistorul comun');
 const scenario=cycle(v);
 if(scenario.t>0)for(const c of scenario.axes){
  const a=c.a;
  c.max=a==='X'?v.motX.nN:Math.min(v.motY.nN,y.ncr_adm,70000/y.surub.d0);
  c.ok=c.acc<=p.aadm && c.rpm<=c.max;
 }
 const cmp=x.nmot/600;
 const sync={time:h,v:1.5*p.SY/h,a:4.5*p.SY/h**2,vx:1.5*p.SX/h,ax:4.5*p.SX/h**2};
 sync.result=Math.hypot(sync.a,sync.ax);
 warn(sync.result<=p.aadm+1e-9,'accelerația rezultantă în regimul sincronizat');
 const ss=stop.X.normalAcc>0?Math.floor(stop.X.normalAcc*10+1e-8)/10:0;
 const ssTime=ss>0?v.kinX.vmax/ss:null;
 const rack=p.SX+2*stop.X.allowance;
 return {issues,stop,motor,rack,rp,ss,ssTime,sync,scenario,
   reserve:x.Ft_adm/x.F_13,util:100*x.Mout_peak_12/rp.Mmax,
   step:{factor:cmp,inertia:v.Jext_X*1e4*cmp**2},
   brake:{bus,pxy,power,rmin,rmax,R,rating,pulse:R?U2/R:null}};
}
module.exports={design};
