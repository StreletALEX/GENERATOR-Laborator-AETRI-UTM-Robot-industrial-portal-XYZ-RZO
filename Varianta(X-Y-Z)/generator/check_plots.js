const assert=require('node:assert/strict');
const {compute,getInputs,plotData}=require('./compute');
const ids=[...new Set([12,13,14,15,16,17,18,20,21,...Object.keys(require('./data/variants.json')).map(Number)])];
const cases={};
const {parseCSV,variantCSV}=require('./variant_csv');
const base=process.env.LUCRARE_DIR||require('path').join(__dirname,'..','Lucrare');
const inputs=ids.map(id=>[id,getInputs(id)]);
for(const id of ids){
  const file=variantCSV(base,id);
  if(file) inputs.push(['csv-'+id,parseCSV(require('fs').readFileSync(file,'utf8'))]);
}
for(const [id,input] of inputs){
  for(const x of ['CD','CR'])for(const y of ['CD','SB']){
    const v=compute({...input,trans_X:x,trans_Y:y,trans_Z:'SB'});
    const p=plotData(v);
    assert.equal(p.blocks.length,10);
    for(const a of 'ZYX'){
      const r=p.axes[a];
      const blocks=p.blocks.filter(b=>b[0]===a);
      assert.equal(r.transmission,v.inp['trans_'+a]);
      assert.equal(r.nominal,v['mot'+a].MN);
      assert.equal(r.rms,v.D['Mech_'+a]);
      assert.equal(r.peak,v.D['Mmax_'+a]);
      const at=time=>r.torque[r.times.findIndex(t=>t>time)-1];
      assert.equal(r.times.length,r.torque.length+1);
      assert.ok(r.times.every((t,i)=>!i||t>r.times[i-1]));
      assert.equal(blocks.length*3,v.D[a].length);
      blocks.forEach(([,start,duration],i)=>{
        assert.equal(duration,input['t'+a]);
        for(let j=0;j<3;j++)assert.equal(at(start+duration*(j+.5)/3),v.D[a][3*i+j].M);
      });
      if(a==='Z'){
        for(const [m,hold] of [[v.D.Mhold_p,v.thold_p],[v.D.Mhold_g,v.thold_g]]){
          const duration=r.torque.reduce((s,t,i)=>s+(t===m?r.times[i+1]-r.times[i]:0),0);
          assert.ok(Math.abs(duration-hold)<1e-8);
        }
      }else assert.equal(at(0),0);
    }
    cases[id+'-'+x+'-'+y]=p;
  }
}
console.log(Object.keys(cases).length+' configurations passed');
if(process.argv[2])require('fs').writeFileSync(process.argv[2],JSON.stringify(cases));
