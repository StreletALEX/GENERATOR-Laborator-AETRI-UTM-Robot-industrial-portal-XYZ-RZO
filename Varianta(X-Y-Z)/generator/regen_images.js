const path=require('path'),fs=require('fs');
const {execFileSync}=require('child_process');
const {compute,getInputs,plotData}=require('./compute');
function render(data,dir){
  fs.mkdirSync(dir,{recursive:true});
  execFileSync('python',[path.join(__dirname,'images','gen_images.py'),'-',dir],
    {input:JSON.stringify(data),stdio:['pipe','inherit','inherit'],env:{...process.env,MPLBACKEND:'Agg',PYTHONUTF8:'1'}});
}
function generate(v,dir){
  generateFrom(compute(getInputs(v)),dir);
}
function generateFrom(value,dir){
  render(plotData(value),dir);
  if(value.beltStudy||value.mixedStudy)execFileSync(process.env.XYZ_PYTHON||'python',[path.join(__dirname,'images','belt_schemes.py'),dir],
    {input:JSON.stringify(value),stdio:['pipe','inherit','inherit'],windowsHide:true});
}
module.exports={generate,render};
if(require.main===module){
  const ids=process.argv.slice(2).map(Number);
  if(!ids.length)throw Error('Usage: node regen_images.js 15 [12 ...]');
  const base=process.env.LUCRARE_DIR||path.join(__dirname,'..','Lucrare');
  const {parseCSV,variantCSV}=require('./variant_csv');
  for(const id of ids){
    const file=variantCSV(base,id);
    const input=file?parseCSV(fs.readFileSync(file,'utf8')):getInputs(id);
    generateFrom(compute(input),path.join(base,'Varianta '+id));
  }
}
