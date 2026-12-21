// Only cache the TOC results. Preserve all original styles, formulas and media.
const fs=require('fs'), path=require('path'), Zip=require('adm-zip');
const file=process.argv[2], tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'xyz-'));
const copy=path.join(tmp,'index.docx');
try {
 fs.copyFileSync(file,copy);
 require('child_process').execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-File',path.join(__dirname,'update_contents.ps1'),copy],{stdio:'inherit',timeout:150000});
 const src=new Zip(file), doc='word/document.xml', field=/<w:sdtContent>[\s\S]*?<\/w:sdtContent>/;
 const rendered=new Zip(copy).readAsText(doc).match(field)[0];
 const rows=[];
 for(const [p] of rendered.matchAll(/<w:p\b[^>]*>[\s\S]*?<\/w:p>/g)){
   const parts=[...p.matchAll(/<w:t(?:\s[^>]*)?>(.*?)<\/w:t>/g)].map(x=>x[1]);
   if(parts.length<2) continue;
   const page=parts.pop();
   if(!/^\d+$/.test(page)) throw Error('Invalid page '+page);
   const indent=p.includes('w:val="TOC2"')?240:0;
   const run = text => '<w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>'+text+'</w:t></w:r>';
   rows.push('<w:p><w:pPr><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9344"/></w:tabs><w:spacing w:before="0" w:after="0" w:line="270" w:lineRule="exact"/><w:ind w:firstLine="0" w:left="'+indent+'"/></w:pPr>'+run(parts.join(''))+'<w:r><w:tab/></w:r>'+run(page)+'</w:p>');
 }
 if(rows.length<6) throw Error('Missing TOC entries');
 const begin='<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText>TOC \\o "1-2" \\h</w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r>';
 const content=rows.join('').replace('</w:pPr>','</w:pPr>'+begin).replace(/<\/w:p>$/,'<w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>');
 src.updateFile(doc,Buffer.from(src.readAsText(doc).replace(field,()=>'<w:sdtContent>'+content+'</w:sdtContent>')));
 src.writeZip(file);
 console.log('Cached TOC entries:',rows.length);
} finally {
 if(fs.existsSync(copy))fs.unlinkSync(copy);
 fs.rmdirSync(tmp);
}
