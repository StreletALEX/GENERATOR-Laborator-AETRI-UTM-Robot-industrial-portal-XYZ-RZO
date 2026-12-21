from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
from copy import deepcopy
import sys
file=Path(sys.argv[1])
with ZipFile(file) as z:
 parts=[(i,z.read(i)) for i in z.infolist()]
w='{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
m='{http://schemas.openxmlformats.org/officeDocument/2006/math}'
import json,re
v=json.loads(sys.stdin.buffer.read().decode('utf8'))
def sub(parent,name,**attrs):
 return E.SubElement(parent,w+name,{w+k:str(t) for k,t in attrs.items()})
def fmt(n,d=2):
 return f'{n:.{d}f}'.rstrip('0').rstrip('.').replace('.',',')
def content(node):
 return ''.join(t.text or '' for t in node.iter(w+'t'))
def para(parent,s,bold=False,size=20,center=False,keep=False):
 p=sub(parent,'p')
 pr=sub(p,'pPr')
 if keep:sub(pr,'keepNext')
 sub(pr,'spacing',before=40,after=40,line=240,lineRule='auto')
 sub(pr,'ind',firstLine=0,left=0,right=0)
 sub(pr,'jc',val='center' if center else 'left')
 run=sub(p,'r')
 st=sub(run,'rPr')
 sub(st,'rFonts',ascii='Times New Roman',hAnsi='Times New Roman')
 if bold:sub(st,'b')
 sub(st,'sz',val=size)
 sub(run,'t').text=s
 return p
def grid(rows,widths,keep=True):
 t=E.Element(w+'tbl')
 pr=sub(t,'tblPr')
 sub(pr,'tblW',w=sum(widths),type='dxa')
 sub(pr,'jc',val='center')
 borders=sub(pr,'tblBorders')
 for edge in ('top','left','bottom','right','insideH','insideV'):
  sub(borders,edge,val='single',sz=5,color='697F91')
 sub(pr,'tblLayout',type='fixed')
 g=sub(t,'tblGrid')
 for width in widths:sub(g,'gridCol',w=width)
 for i,row in enumerate(rows):
  tr=sub(t,'tr')
  trpr=sub(tr,'trPr')
  sub(trpr,'cantSplit')
  if not i:sub(trpr,'tblHeader')
  for j,(s,width) in enumerate(zip(row,widths)):
   tc=sub(tr,'tc')
   props=sub(tc,'tcPr')
   sub(props,'tcW',w=width,type='dxa')
   if not i or (len(row)>4 and row[-1]=='Ales'):sub(props,'shd',fill='DAE8F3' if not i else 'E1F2EC')
   sub(props,'vAlign',val='center')
   para(tc,s,not i,19,not i or len(row)>4,keep and i<len(rows)-1)
 return t
def insert_table(anchor,title,rows,widths):
 cap=para(body,title,True,21,True,True)
 anchor.addprevious(cap)
 anchor.addprevious(grid(rows,widths))
def candidates(a):
 chosen=v['mot'+a]['tip']
 rpm=v['ns'] if a=='Z' else v['ax'+a]['nmot']
 rows=[['Motor A1','MN·kamb [N·m]','Mvârf [N·m]','nN [rot/min]','Jext/Jr','Mfr [N·m]','Verdict']]
 for c in v['cand'+a]:
  motor=c['m']
  issues=[]
  if v['D']['Mech_'+a]>v['kamb']*motor['MN']:issues.append('termic')
  if 1.2*v['D']['Mmax_'+a]>motor['Mmax']:issues.append('vârf')
  if rpm>motor['nN']:issues.append('turație')
  if c['rap']>10:issues.append('inerție')
  if not c['brake_ok']:issues.append('frână')
  selected=motor['tip']==chosen
  status=', '.join(issues) or 'Admis'
  if selected:status='Ales' if not issues else 'De revizuit — '+status
  rows.append([motor['tip'],fmt(motor['MN']*v['kamb'],4),fmt(motor['Mmax']),str(motor['nN']),fmt(c['rap'],2 if selected else 3),fmt(motor['Mfr']) if a=='Z' else '—',status])
  if selected:break
 return rows
def expand(body):
 for i,a in enumerate('ZYX',1):
  anchor=next(p for p in body if content(p).startswith('Pe '+a+', Mech ='))
  insert_table(anchor,f'Tabelul 3.{i}. Preselecția pe {a} — criterii neîndeplinite la pragul Jext/Jr ≤ 10',candidates(a),[1470,1230,1040,1180,1120,1040,2180])
 apparatus=next(t for t in body if t.tag==w+'tbl' and 'servoconvertoare' in content(t) and 'Poz.' in content(t))
 additions=[('Senzor de prezență la B','PNP','paletă în poziție','1'),('Confirmare frână Z','contact de stare','frână închisă / deschisă','1'),('Modul de siguranță pentru axe','SS1, SLS','monitorizare independentă, interfață STO','1')]
 for row in additions:
  clone=deepcopy(apparatus.findall(w+'tr')[-1])
  cells=clone.findall(w+'tc')
  assert len(cells)==5
  for cell,s in zip(cells,[str(len(apparatus.findall(w+'tr'))),*row]):
   for p in cell.findall(w+'p'):cell.remove(p)
   para(cell,s,size=18)
  apparatus.append(clone)
 anchor=next(p for p in body if content(p).startswith('Secvența') or content(p).startswith('Coborârea în A necesită'))
 io=[['Circuit','Intrări și confirmări','Ieșiri și comenzi'],
 ['Proces, 24 V','Referințe X, Y, Z. Piesă în A, paletă în B, vacuum, contact de frână Z.','Ejector, eliberare, permisie conveior, semnalizare.'],
 ['EtherCAT','Poziții, viteze, stare axe, erori și confirmarea staționării.','Traiectorii X, Y, Z, autorizare, solicitare de oprire și comandă frână prin convertor.'],
 ['Operator','START, STOP, alegerea modului și cereri de deplasare manuală.','Stare ciclu, număr de piese și alarme pe HMI.'],
 ['Siguranță','Urgențe, ușă, scanner, limitatoare, validare manuală, resetare, viteze și contact auxiliar.','SS1, STO pe două canale, SLS în reglaj și contactor principal.']]
 insert_table(anchor,'Tabelul 5.1. Semnalele de comandă și siguranță',io,[1810,3780,3670])
 chapter=0
 for p in body.findall(w+'p'):
  title=content(p)
  if re.match(r'^[1-6]\. ',title) and p.find(w+'pPr/'+w+'pStyle') is not None and p.find(w+'pPr/'+w+'pStyle').get(w+'val')=='Titlu1':
   chapter=int(title[0]);count=0
  if title=='Concluzii':chapter='C';count=0
  if title.startswith('Anexa A. Extrase'):
   sub(p.find(w+'pPr'),'pageBreakBefore')
  if title.startswith('Tabelul 3.4.'):
   pr=p.find(w+'pPr')
   if pr is not None:sub(pr,'keepNext')
  for eq in p.iter(m+'oMath'):
   count+=1
   run=E.SubElement(eq,m+'r')
   E.SubElement(E.SubElement(run,m+'rPr'),m+'nor')
   sub(sub(run,'rPr'),'sz',val=18)
   E.SubElement(run,m+'t').text=f' ({chapter}.{count})'

for k,(info,data) in enumerate(parts):
 if info.filename!='word/document.xml': continue
 root=E.fromstring(data)
 body=root.find(w+'body')
 for i,paragraph in enumerate(list(body)):
  if i<18 or paragraph.tag!=w+'p' or paragraph.find('.//'+m+'oMath') is not None:continue
  runs=paragraph.findall(w+'r')
  text=''.join(t.text or '' for t in paragraph.iter(w+'t'))
  if not text or paragraph.find('.//'+w+'drawing') is not None: continue
  if '¶' in text:
   assert not paragraph.findall(w+'hyperlink')
   idx=body.index(paragraph)
   body.remove(paragraph)
   for n,s in enumerate(text.split('¶')):
    a=E.Element(w+'p')
    if paragraph.find(w+'pPr') is not None:a.append(deepcopy(paragraph.find(w+'pPr')))
    r=E.SubElement(a,w+'r')
    props=E.SubElement(r,w+'rPr')
    E.SubElement(props,w+'rFonts',{w+'ascii':'Times New Roman',w+'hAnsi':'Times New Roman'})
    E.SubElement(props,w+'sz',{w+'val':'24'})
    E.SubElement(r,w+'t').text=s.strip()
    body.insert(idx+n,a)
  else:
   for r in runs:
    props=r.find(w+'rPr')
    if props is None:continue
    for el in list(props):
     if el.tag in (w+'vertAlign',w+'position') or (len(text)>90 and el.tag in (w+'b',w+'i',w+'bCs',w+'iCs',w+'u',w+'spacing',w+'sz',w+'szCs')):props.remove(el)
    if len(text)>90:E.SubElement(props,w+'sz',{w+'val':'24'})
 for r in body.iter(w+'r'):
  if r.find(w+'t') is None:continue
  for a in r.findall(w+'rPr/'+w+'vertAlign'): a.getparent().remove(a)
 expand(body)
 assert len(list(body.iter(w+'tbl')))==17
 assert not list(body.iter(w+'vertAlign'))
 tags=[list(eq.iter(m+'t'))[-1].text.strip() for eq in body.iter(m+'oMath')]
 assert len(tags)==len(set(tags)) and all(re.fullmatch(r'\([1-6C]\.\d+\)',tag) for tag in tags)
 assert 'θ' not in content(body)
 out=E.tostring(root,encoding='UTF-8',xml_declaration=True,standalone=True)
 assert '¶' not in out.decode()
 parts[k]=(info,out)
with ZipFile(file,'w') as z:
 for i,data in parts:z.writestr(i,data)
