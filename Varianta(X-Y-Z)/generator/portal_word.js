const {execFileSync}=require('child_process');
const path=require('path');
function render(v,file){
 if (!v.portal && !v.beltStudy) return;
 execFileSync(process.env.XYZ_PYTHON||'python',[path.join(__dirname,v.beltStudy?'belt_word.py':'portal_word.py'),file],{
  input:JSON.stringify(v),stdio:['pipe','inherit','inherit'],windowsHide:true
 });
}
module.exports={render};
