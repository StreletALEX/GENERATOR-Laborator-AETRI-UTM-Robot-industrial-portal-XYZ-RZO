// generate.js — one-command pipeline: data -> docx -> verify -> images
// Usage:
//   node generate.js <variant>                       # existing variant (12/13/20)
//   node generate.js --data <file.json> [--variant N] # new variant from a JSON data file
//   node generate.js --data <file.csv>  [--variant N] # new variant from a CSV (key,value)
//
// Creates a separate folder per variant: <BASE>/Varianta N/
// Contents: varianta.csv, Varianta N.docx, ciclograma.png, diagrame_sarcina.png
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

// working folder: the repo's Lucrare/ by default; override with the LUCRARE_DIR env var
const BASE = process.env.LUCRARE_DIR || path.join(__dirname, '..', 'Lucrare');
const ROOT = __dirname;   // generator/ folder — scripts and data live here

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { cwd: ROOT, stdio: 'inherit', ...opts });
  if (r.status !== 0) { console.error(`FAILED: ${cmd} ${args.join(' ')}`); process.exit(r.status || 1); }
}

const {parseCSV,variantCSV}=require('./variant_csv');
const args = process.argv.slice(2);
let variant = null;
let dataFile = null;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--data') { dataFile = args[++i]; }
  else if (args[i] === '--variant') { variant = parseInt(args[++i], 10); }
  else if (!variant && !dataFile) { variant = parseInt(args[i], 10); }
}

if(variant && !dataFile) dataFile=variantCSV(BASE,variant);
if(dataFile)console.log('Fișier de intrare: '+path.resolve(dataFile));
// ---------- new variant from data file ----------
if (dataFile) {
  const raw = fs.readFileSync(dataFile, 'utf8');
  const data = dataFile.toLowerCase().endsWith('.csv') ? parseCSV(raw) : JSON.parse(raw);
  if (!data.varianta) {
    const existing = Object.keys(JSON.parse(fs.readFileSync(ROOT + '/data/variants.json', 'utf8') || '{}'));
    const nums = existing.map(Number).filter(n => !isNaN(n));
    data.varianta = variant || (Math.max(12, 13, 20, ...nums) + 1);
  }
  if (variant) data.varianta = variant;
  if (!Number.isSafeInteger(data.varianta) || data.varianta < 1) throw Error('Număr de variantă invalid');
  const result = require('./compute').compute(data);
  Object.assign(data, {trans_X:result.axX.tip, trans_Y:result.axY.tip, trans_Z:'SB'});
  let store = {};
  store = JSON.parse(fs.readFileSync(ROOT + '/data/variants.json', 'utf8'));
  store[data.varianta] = data;
  fs.writeFileSync(ROOT + '/data/variants.json', JSON.stringify(store, null, 2), 'utf8');
  variant = data.varianta;
  console.log(`Variant ${variant} data saved.`);
}

if (!variant) { console.error('Usage: node generate.js <variant>  OR  node generate.js --data <file> [--variant N]'); process.exit(1); }

// ---------- create variant folder ----------
const variantDir = path.join(BASE, `Varianta ${variant}`);
fs.mkdirSync(variantDir, { recursive: true });

// Never relabel a different variant's CSV.
const input = require('./compute').getInputs(variant);
const csv = dataFile && /\.csv$/i.test(dataFile)
  ? fs.readFileSync(dataFile,'utf8').replace(/^\uFEFF?varianta,.*\r?\n?/gim,'')
  : Object.entries(input).filter(([key])=> !['varianta','faze','alim'].includes(key))
      .map(([key,val])=>key.replace(/^trans_/,'comp ')+','+val).join('\n')+'\n';
const target = path.join(variantDir,'varianta.csv');
const snapshot = 'varianta,'+variant+'\n'+csv;
if (!fs.existsSync(target) || (dataFile && path.resolve(dataFile) !== path.resolve(target) &&
    fs.readFileSync(target,'utf8').replace(/\r/g,'').trim() !== snapshot.replace(/\r/g,'').trim())) {
  fs.writeFileSync(target,snapshot);
}
console.log('Transmisii X/Y/Z',input.trans_X,input.trans_Y,input.trans_Z);

const docxName = (variant === 13) ? 'Varianta mea.docx' : `Varianta ${variant}.docx`;
const docxPath = path.join(variantDir, docxName);
const unitsFile = (variant === 13) ? path.join(ROOT, 'data', 'units_out.json') : path.join(ROOT, 'data', `units_${variant}.json`);

// ---------- generate images first (apply.js embeds them into the docx) ----------
console.log(`\n=== Generating variant ${variant} ===`);

// ---------- generate images ----------
require('./regen_images').generate(variant,variantDir);

// ---------- build + verify docx (embeds the freshly generated PNGs) ----------
run('node', ['apply.js', String(variant), docxPath]);
run('node', ['extract.js', docxPath, unitsFile]);
run('node', ['verify_final.js', String(variant), docxPath]);

// Base math and tables were validated above. Expand the rack/screw report before pagination.
const computed = require('./compute').compute(input);
require('./portal_word').render(computed,docxPath);

// Cache the TOC with Word's own pagination after the XML and figure checks.
if (process.platform === 'win32' && process.env.XYZ_SKIP_WORD !== '1') {
  run('node', ['cache_contents.js', path.resolve(docxPath)]);
  run('node', ['verify_final.js', String(variant), docxPath]);
}
require('./check_portal').check(computed,docxPath);
console.log(`\nDONE. Output folder: ${variantDir}`);
console.log(`  - varianta.csv`);
console.log(`  - ${docxName}`);
console.log(`  - ciclograma.png`);
console.log(`  - diagrame_sarcina.png`);
