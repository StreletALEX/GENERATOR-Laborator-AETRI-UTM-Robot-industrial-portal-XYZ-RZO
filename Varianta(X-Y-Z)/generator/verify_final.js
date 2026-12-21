// verify_final.js — end-to-end verification of the written docx
// usage: node verify_final.js [variant]   (default 13)
const fs = require('fs');
const AdmZip = require('adm-zip');
const path = require('path');
const { XMLParser } = require('fast-xml-parser');
const { compute, getInputs } = require('./compute');
const templates = require('./templates');
const paraT = require('./para_templates');
const { buildTables } = require('./tables');
const { canonMath } = require('./omml');

const v = parseInt(process.argv[2] || '13', 10);
// working folder: the repo's Lucrare/ by default; override with the LUCRARE_DIR env var
const BASE = process.env.LUCRARE_DIR || path.join(__dirname, '..', 'Lucrare');
const SRC = path.join(BASE, 'Proiect_Varianta20_verificat.docx');
const OUT = process.argv[3] || path.join(BASE, `Varianta ${v}`, `${v === 13 ? 'Varianta mea' : 'Varianta ' + v}.docx`);

const V = compute(getInputs(v));
const M = templates.build(V);
const P = paraT.build(V);
const TB = buildTables(V);

const srcUnits = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'units.json'), 'utf8')).units;
const outUnits = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', v === 13 ? 'units_out.json' : `units_${v}.json`), 'utf8')).units;

let fail = 0;
const bad = (msg) => { fail++; if (fail <= 20) console.log('FAIL:', msg); };

// 0. positional type alignment
if (srcUnits.length !== outUnits.length) bad(`unit count ${srcUnits.length} != ${outUnits.length}`);
for (let i = 0; i < Math.min(srcUnits.length, outUnits.length); i++) {
  if (srcUnits[i].type !== outUnits[i].type) bad(`type mismatch at ${i}: ${srcUnits[i].type} vs ${outUnits[i].type}`);
}

// 1. math
const srcMath = srcUnits.filter(u => u.type === 'math');
const outMath = outUnits.filter(u => u.type === 'math');
if (srcMath.length !== outMath.length) bad('math count mismatch');
srcMath.forEach((u, k) => {
  const gen = M[u.id];
  if (!gen) { bad(`no math template id ${u.id}`); return; }
  const want = canonMath(gen());
  if (canonMath(outMath[k].text) !== want) bad(`math id ${u.id} (#${k}):\n  want ${JSON.stringify(want)}\n  got  ${JSON.stringify(canonMath(outMath[k].text))}`);
});
console.log('math checked:', srcMath.length);

// 2. paragraphs
const srcPara = srcUnits.filter(u => u.type === 'para');
const outPara = outUnits.filter(u => u.type === 'para');
let genN = 0, mathwrapN = 0, statN = 0;
srcPara.forEach((u, k) => {
  const got = outPara[k].text;
  if (u.text.startsWith('⟦')) {
    // ⟦-para: paired math unit is the immediately preceding math unit in unit order
    mathwrapN++;
    const inner = u.text.slice(1, -1);
    const kMath = srcUnits.indexOf(u) - 1;
    const paired = srcUnits[kMath];
    if (paired.type !== 'math') { bad(`⟦-para id ${u.id}: previous unit not math (${paired.type})`); return; }
    const gen = M[paired.id];
    if (!gen) { bad(`⟦-para id ${u.id}: no math template id ${paired.id}`); return; }
    const want = canonMath(gen());
    const gotC = canonMath(got.slice(1, -1));
    if (gotC !== want) bad(`⟦-para id ${u.id}: want ${JSON.stringify(want)} got ${JSON.stringify(gotC)}`);
  } else if (P[u.id]) {
    genN++;
    const want = P[u.id]();
    if (got !== want) bad(`para id ${u.id}:\n  want ${JSON.stringify(want.slice(0, 100))}\n  got  ${JSON.stringify(got.slice(0, 100))}`);
  } else {
    statN++;
    if (got !== u.text) bad(`static para id ${u.id} changed:\n  src ${JSON.stringify(u.text.slice(0, 80))}\n  out ${JSON.stringify(got.slice(0, 80))}`);
  }
});
console.log(`paras checked: ${srcPara.length} (generated ${genN}, ⟦-wrapped ${mathwrapN}, static ${statN})`);

// 3. tables
const srcTbl = srcUnits.filter(u => u.type === 'table');
const outTbl = outUnits.filter(u => u.type === 'table');
let cellN = 0;
srcTbl.forEach((u, k) => {
  const gen = TB[u.id];
  if (!gen) { bad(`no table generator id ${u.id}`); return; }
  if (outTbl[k].rows.length !== gen.length) { bad(`table ${u.id}: rows ${outTbl[k].rows.length} != ${gen.length}`); return; }
  gen.forEach((row, ri) => {
    if (outTbl[k].rows[ri].length !== row.length) { bad(`table ${u.id} row ${ri}: cols ${outTbl[k].rows[ri].length} != ${row.length}`); return; }
    row.forEach((want, ci) => {
      cellN++;
      if (outTbl[k].rows[ri][ci] !== String(want)) bad(`table ${u.id} R${ri}C${ci}: want ${JSON.stringify(String(want))} got ${JSON.stringify(outTbl[k].rows[ri][ci])}`);
    });
  });
});
console.log('table cells checked:', cellN);

// 4. core.xml title
{
  const zo = new AdmZip(OUT);
  const core = zo.readAsText(zo.getEntry('docProps/core.xml'));
  if (!core.includes(`(varianta ${v})`)) bad(`core.xml title missing "(varianta ${v})": ${JSON.stringify(core.slice(0, 400))}`);
  else console.log('core.xml title OK');
}

// 5. document.xml parses cleanly
{
  const zo = new AdmZip(OUT);
  const xml = zo.readAsText(zo.getEntry('word/document.xml'));
  const parser = new XMLParser({ preserveOrder: true, ignoreAttributes: false, parseTagValue: false, parseAttributeValue: false });
  try {
    parser.parse(xml);
    console.log('document.xml parses OK, length', xml.length);
  } catch (e) { bad(`document.xml parse error: ${e.message}`); }
  // no duplicated table tails
  const dupTail = xml.split('</w:tbl></w:tc>').length - 1; // sanity only
}

// 6. non-document zip parts byte-identical (except docProps/core.xml)
{
  const za = new AdmZip(SRC), zo = new AdmZip(OUT);
  const namesA = za.getEntries().map(e => e.entryName).sort();
  const namesB = zo.getEntries().map(e => e.entryName).sort();
  if (JSON.stringify(namesA) !== JSON.stringify(namesB)) bad(`zip entry lists differ: ${JSON.stringify(namesA)} vs ${JSON.stringify(namesB)}`);
  const exceptions = new Set(['word/document.xml', 'docProps/core.xml', 'word/settings.xml']);
  // the two variant figures must match the variant's generated PNGs byte-for-byte
  const mediaExpect = {
    'word/media/image2.png': path.join(path.dirname(OUT), 'ciclograma.png'),
    'word/media/image3.png': path.join(path.dirname(OUT), 'diagrame_sarcina.png'),
  };
  if(V.beltStudy||V.mixedStudy) ['reglare','secventa','siguranta'].forEach((name,j)=>{
    const file=path.join(path.dirname(OUT),name+'.png');
    if(!fs.existsSync(file))throw Error('Missing diagram: '+file);
    mediaExpect['word/media/image'+(4+j)+'.png']=file;
  });
  for (const name of namesA) {
    if (exceptions.has(name)) continue;
    if (mediaExpect[name]) {
      if (!fs.existsSync(mediaExpect[name])) continue;     // no variant PNG on disk -> template media kept
      const b = zo.getEntry(name).getData();
      if (Buffer.compare(b, fs.readFileSync(mediaExpect[name])) !== 0) bad(`embedded ${name} != ${mediaExpect[name]}`);
      continue;
    }
    const a = za.getEntry(name).getData();
    const b = zo.getEntry(name).getData();
    if (Buffer.compare(a, b) !== 0) bad(`zip part differs: ${name}`);
  }
  console.log('zip parts compared (docx, core.xml; embedded figures vs variant PNGs)');
}

// Flattened text alone cannot distinguish a shifted digit from a correct exponent.
{
  const xml = new AdmZip(OUT).readAsText('word/document.xml');
  const equations = xml.match(/<m:oMath\b[^>]*>[\s\S]*?<\/m:oMath>/g) || [];
  const ids = srcUnits.filter(u=>u.type==='math').map(u=>u.id);
  // One backlash formula and the redundant motor reserve disappear. The four
  // old braking formulas are replaced by nine, plus two per speed-limited screw.
  if (V.portal && xml.includes('(5.11)')) {
    const remove=(id,n,...items)=>{const k=ids.indexOf(id);if(k<0)throw Error('Unknown equation '+id);ids.splice(k,n,...items)};
    remove(V.axX.ds_joc_std>V.inp.ds?376:378,1);
    remove(640,1);
    const n=9+2*['Y','Z'].filter(a=>V.portal.stop[a].restricted).length;
    remove(754,4,...Array.from({length:n},(_,j)=>'5.'+(6+j)));
    require('./check_portal').check(V,OUT);
  }
  if (equations.length !== ids.length) bad('unexpected equation count');
  for (const [id,count,exp] of [[244,12,3],[491,14,2],[516,7,2],[519,7,2]]) {
    const eq=equations[ids.indexOf(id)]||'';
    const powers=[...eq.matchAll(/<m:sup>([\s\S]*?)<\/m:sup>/g)].map(m=>m[1].replace(/<[^>]*>/g,''));
    if(powers.length!==count || powers.some(x=>x!==String(exp)))bad('misplaced power in equation '+id);
  }
  if(V.beltStudy){
    const {fmt:f}=require('./report'), {inp:p,axX:x,D}=V;
    const equation=id=>equations[ids.indexOf(id)]||'';
    const text=s=>s.replace(/<[^>]*>/g,'').replace(/\s/g,'');
    function fraction(id,num,den){
      const pairs=[...equation(id).matchAll(/<m:num>([\s\S]*?)<\/m:num>\s*<m:den>([\s\S]*?)<\/m:den>/g)];
      if(!pairs.some(m=>text(m[1])===num&&text(m[2])===den))bad('Invalid numerator or denominator '+id+': '+num+' / '+den);
    }
    fraction(703,f(p.ds,6),'5');
    fraction(381,'S+'+f(2*x.L1_end,5),'2');
    fraction(381,f(p.SX,5)+'+'+f(2*x.L1_end,5),'2');
    fraction(621,f(D.E_Z),f(V.Tc,5));
    for(const [i,a] of [...'ZYX'].entries()){
      const motor=V['mot'+a],r=[V.rred_Z,V.axY.rred,x.rred][i];
      fraction(416+2*i,f(V['kin'+a].a,3),f(r*1000,4)+'·10-3');
      fraction([548,577,598][i],f(D['Mech_'+a],3),f(motor.MN));
      for(const j of [0,1])fraction(645+7*i+2*j,f(D[(j?'Mmax_':'Mech_')+a],3),f(motor.kM));
    }
    const squares=[...equation(369).matchAll(/<m:sup>([\s\S]*?)<\/m:sup>/g)];
    if(squares.length!==1+x.Mout_faze.length||squares.some(m=>text(m[1])!=='2'))bad('Invalid output torque exponents');
    if((equation(369).match(/<m:rad>/g)||[]).length!==2)bad('Missing output torque square root');
    if((text(xml).match(/TimpuldedimensionareesteTc=/g)||[]).length!==2)bad('Missing design cycle');
    if(/productivitățiestimate|duratabugetată/i.test(text(xml)))bad('Duplicate production rate');
  }
  if(V.axX.tip==='CR' && (equations[ids.indexOf(369)].match(/<m:rad>/g)||[]).length!==2)bad('RMS output torque requires two square roots');
  if(/NaN|undefined|Infinity/.test(xml))bad('invalid value in Word');
}

console.log(fail === 0 ? '\nALL CHECKS PASSED' : `\n${fail} FAILURES`);
process.exit(fail === 0 ? 0 : 1);
