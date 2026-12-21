const fs=require('fs'), path=require('path');
function parseCSV(text) {
  const out = {};
  for (const line of text.split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const idx = t.indexOf(',');
    if (idx < 0) continue;
    const k = t.slice(0, idx).trim();
    const v = t.slice(idx + 1).trim().replace(/,+$/, '').trim();
    if (!k) continue;
    if (k.toLowerCase() === 'varianta') { out._variant = v; continue; }
    if(!v) throw Error('Valoare CSV lipsă pentru '+k);
    const num = Number(v.replace(/^(\-?\d+),(\d+)$/, '$1.$2'));
    out[k] = isNaN(num) ? v : num;
  }
  const map = { Mp:'mp', Mg:'mg', sx:'SX', tx:'tX', Mx:'mX', F0x:'F0X', sy:'SY', ty:'tY', My:'mY', F0y:'F0Y', sz:'hZ', tz:'tZ', Mz:'mZ', a:'alpha', F0z:'F0Z', Tp:'tp', Aadm:'aadm', '????':'ds', '?':'mu','μ':'mu','µ':'mu', S:'ds', Lh:'Lh', Tamb:'Tamb' };
  const norm = {};
  for (const [k, v] of Object.entries(out)) {
    if (k === '_variant') { norm._variant = v; continue; }
    // component rows: "comp X,CP" / "comp X,CR" / "comp X,SB" / "comp X,CD"
    const cm = k.match(/^comp[\s_]*([xyz])$/i);
    if (cm) {
      const code = String(v).trim().toUpperCase();
      const tip = code === 'SB' ? 'SB' : code === 'CD' ? 'CD' : (code === 'CR' || code === 'CP' || code === 'C') ? 'CR' : null;
      if (!tip) throw new Error(`unknown component "${v}" for comp ${cm[1]} (use SB, CD or CP/CR)`);
      norm['trans_' + cm[1].toUpperCase()] = tip;
      continue;
    }
    const nk = map[k] || k;
    norm[nk] = v;
  }
  if (norm.mu === undefined) norm.mu = 0.01;
  // alimentare row (e.g. "alimintarea,230" / "alimentare,1x230"); default 3×400 V
  const alimRaw = norm.alimintarea !== undefined ? norm.alimintarea : norm.alimentare;
  if (alimRaw !== undefined) {
    const s = String(alimRaw);
    norm.U_retea = s.includes('230') ? 230 : s.includes('400') ? 400 : Number(s.replace(/[^\d.]/g, ''));
    if (!norm.U_retea) norm.U_retea = 400;
  }
  delete norm.alimintarea; delete norm.alimentare;
  if (norm.U_retea === undefined) norm.U_retea = 400;
  norm.faze = norm.U_retea === 230 ? 1 : 3;
  norm.alim = norm.faze === 3 ? '3×400 V' : '1×230 V';
  if (norm.ds === undefined && norm['????'] !== undefined) norm.ds = norm['????'];
  if (norm.U_retea === undefined) norm.U_retea = 400;
  if (norm.trans_X === undefined) norm.trans_X = 'CD';
  if (norm.trans_Y === undefined) norm.trans_Y = 'CD';
  if (norm.trans_Z === undefined) norm.trans_Z = 'SB';
  if (norm.varianta === undefined && norm._variant !== undefined) norm.varianta = Number(norm._variant);
  delete norm._variant;
  delete norm['????'];
  return norm;
}

// Use the main CSV only when its declared number matches the requested variant.
function variantCSV(BASE,variant) {
  let dataFile=null;
  const local = path.join(BASE,'Varianta '+variant,'varianta.csv');
  const main = path.join(BASE,'varianta.csv');

  if (fs.existsSync(local)) {
    const row = parseCSV(fs.readFileSync(local,'utf8'));

    if (row.varianta === variant) dataFile = local;
  }
  if (!dataFile && fs.existsSync(main) && parseCSV(fs.readFileSync(main,'utf8')).varianta === variant) dataFile = main;
  return dataFile;
}
module.exports={parseCSV,variantCSV};
