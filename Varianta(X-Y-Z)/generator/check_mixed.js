const assert=require('node:assert/strict');
const {compute,getInputs,plotData}=require('./compute');
const {checks}=require('./report');
const base=getInputs(12);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' != '+b);
const models=new Set();
for(const changes of [{},{SY:1,tY:1.5},{SY:1.6,tY:2.3,mp:50},{SY:1.6,tY:2.5,mp:100},{ds:.1}]){
 const v=compute({...base,...changes}),y=v.axY,b=v.mixedStudy,c=y.belt[y.belt_ales];
 assert.equal(v.axX.tip,'CR');assert.equal(y.tip,'CD');
 models.add(y.belt_ales);
 near(y.span,v.inp.SY+2*b.stops.Y.space);
 near(y.mcurea,2*y.span*c.mp);
 near(b.fe,Math.sqrt(4*c.csp*1e6/y.span/y.m_piesa)/(2*Math.PI));
 near(b.loop,2*y.span+y.z_ales*.01);
 near(b.rack,v.inp.SX+2*b.stops.X.space);
 assert.equal(b.linear,b.total>(1-b.reserveFraction)*v.inp.ds);
 assert.ok(b.xy<=v.inp.aadm+1e-9);
 for(const a of 'XYZ'){
   assert.ok(b.stops[a].space>=b.stops[a].need-1e-9);
   if(!Object.keys(changes).length)assert.deepEqual(checks(v,a),[]);
 }
 plotData(v);
}
assert.ok(models.size>1);
console.log('CP/CD/SB OK', [...models]);
