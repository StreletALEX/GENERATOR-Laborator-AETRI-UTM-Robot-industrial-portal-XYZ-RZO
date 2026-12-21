const assert=require('node:assert/strict');
const Zip=require('adm-zip');
const {fmt}=require('./report');
function check(v,file){
 if(!v.portal)return;
 const xml=new Zip(file).readAsText('word/document.xml');
 const text=xml.replace(/<[^>]+>/g,'').replace(/\s+/g,' ');
 const t=v.portal;
 for(const s of ['Varianta '+v.inp.varianta,'cremalieră – pinion (CP)',v.axX.pinion,v.surub.tip,v.axY.surub.tip,
   'L utilă = '+fmt(t.rack,5)+' m','2 · aqs','(5.11)','29rezistor de frânare extern','1,5 s','1,0 s','Tabelul 3.3.',
   ...['X','Y','Z'].flatMap(a=>[v['mot'+a].tip,v['conv_ales_'+a].tip,...t.motor[a].faults])]){
   assert.ok(text.includes(s),'Lipsește din nota CP–ȘB–ȘB: '+s);
 }
 assert.equal([...xml.matchAll(/<w:drawing\b/g)].length,6);
 assert.doesNotMatch(text,/\bNaN\b|undefined|Infinity|AT10|\bcurea\b|\(CR\)/);
 if(t.brake.R)assert.ok(text.includes(t.brake.R+' Ω'));
 for(const a of 'YZ'){
  const u=t.stop[a];
  if(u.restricted)assert.ok(text.includes('Pe '+a+', menținerea lungimii șurubului impune'));
 }
 console.log('Portal report verified: '+file);
}
module.exports={check};
if(require.main===module){
 const c=require('./compute');
 check(c.compute(c.getInputs(Number(process.argv[2]))),process.argv[3]);
}
