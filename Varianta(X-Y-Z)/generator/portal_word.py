from lxml import etree as E
from zipfile import ZipFile,ZIP_DEFLATED
from copy import deepcopy as cp
import re
import json,sys,os
from pathlib import Path
class Data(dict):
    __getattr__=dict.__getitem__
v=json.loads(sys.stdin.buffer.read(),object_hook=Data)
path=Path(sys.argv[1])
archive=ZipFile(path)
r=E.fromstring(archive.read('word/document.xml'))
W='{'+r.nsmap['w']+'}'
M='{'+r.nsmap['m']+'}'
b=list(r.find(W+'body'))
def txt(p):return ''.join(t.text or '' for t in p.iter('{*}t'))
def write(p,s):
 if p.tag!=W+'p':raise ValueError('Bloc Word incompatibil')
 for x in list(p):
  if x.tag!=W+'pPr':p.remove(x)
 E.SubElement(E.SubElement(p,W+'r'),W+'t').text=s
 return p
def put(i,s):
 a,*more=s.split('|');p=write(b[i],a)
 for a in more:
  k=write(cp(b[50]),a);p.addnext(k);p=k
def drop(*ii):
 for i in ii:b[i].getparent().remove(b[i])
def cell(n,k,s):
 c=b[523].findall(W+'tr')[n].findall(W+'tc')[k];write(c.find(W+'p'),s)
for p in b[19:]:
 for rr in p.iter(W+'r'):
  if rr.getparent().tag==W+'p':
   for pr in rr.findall(W+'rPr'):
    for x in list(pr):
     if x.tag in [W+t for t in ('vertAlign','position','i','iCs','spacing','w','kern','sz','szCs')]:pr.remove(x)
def before(s):b[551].addprevious(write(cp(b[544]),s))
extra=[]
def eq(*items):
 p=cp(b[541])
 for x in list(p):
  if x.tag!=W+'pPr':p.remove(x)
 m=E.SubElement(E.SubElement(p,M+'oMathPara'),M+'oMath')
 def mr(p,s):
  rr=E.SubElement(p,M+'r')
  E.SubElement(E.SubElement(rr,M+'rPr'),M+'nor')
  E.SubElement(rr,M+'t').text=s
 for a in items:
  if isinstance(a,tuple):
   f=E.SubElement(m,M+'f')
   for k,t in zip(('num','den'),a):mr(E.SubElement(f,M+k),t)
  else:mr(m,a)
 b[551].addprevious(p);extra.append(p)
def summary(title,rows):
 b[461].addprevious(write(cp(b[451]),title))
 tb=cp(b[452])
 for i,row in enumerate(tb.findall(W+'tr')):
  if i>=len(rows):tb.remove(row);continue
  for c,s in zip(row.findall(W+'tc'),rows[i]):write(c.find(W+'p'),s)
 b[461].addprevious(tb)

# Positions are the immutable top-level blocks of Proiect_Varianta20_verificat.docx.
# Fail on a changed template instead of editing unrelated paragraphs.
if len(b)!=601 or any(b[i].tag!=W+'tbl' for i in [20,210,266,452,523,598]) or not txt(b[539]).startswith('5.4'):
 raise ValueError('Structura șablonului Word s-a schimbat.')
def f(n,d=2):
 if n is None: return '—'
 return format(n,'.'+str(d)+'f').replace('.',',')
def g(n,d=2):
 a=f(n,d)
 return a.rstrip('0').rstrip(',') if ',' in a else a
def test(a,b,d=2):
 return f(a,d)+(' ≤ ' if a<=b+1e-9 else ' > ')+f(b,d)
p,x,y,z,D,d=v.inp,v.axX,v.axY,v.surub,v.D,v.portal
m,s,B=d.motor,d.stop,d.brake
axes='ZYX'
def motor(a):return v['mot'+a]
def conv(a):return v['conv_ales_'+a]
def join(fn):return ' '.join(fn(a) for a in axes)
def block(i,text):b[i].addprevious(write(cp(b[50]),text))

# Input data, requirements and mechanics
put(24,'Datele de dimensionare provin din fișa individuală și din anexa A a Îndrumarului. În calcule se păstrează valorile nerotunjite. Numerele formulelor notei sunt organizate pe capitole, iar relațiile din Îndrumar se citează separat.')
joc=x.ds_joc_std if x.ds_joc_std<=p.ds else x.ds_joc_R
rp='RP-060' if x.ds_joc_std<=p.ds else 'RP-060-R'
steps='o treaptă' if x.i_1t else 'două trepte'
put(50,f'Mișcare. Profilul trapezoidal are trei faze egale. În regim normal accelerația prehensorului este limitată la {g(p.aadm)} m/s². La transfer se verifică și rezultanta accelerațiilor orizontale.|Precizie. Repetabilitatea cerută este ±{g(p.ds)} mm. Se adoptă un pas de măsurare de maximum {g(v.ds_rez_cerut,5)} mm. Jocul reductorului X produce o abatere de {f(joc,4)} mm la cărucior, prin raza pinionului. Jocul danturii se verifică la inversare.|Regim. Ciclul durează {g(v.Tc)} s și permite aproximativ {f(v.N_cicluri,0)} cicluri/h. Transmisiile trebuie să asigure {g(p.Lh)} h. La {g(p.Tamb)} °C se folosește factorul termic {g(v.kamb,3)}. Se propune gradul de protecție IP54.|Alimentare și comandă. Se utilizează rețeaua de {v.alim_txt}. PLC-ul coordonează trei axe prin EtherCAT și sincronizează transferul cu conveiorul și paletizarea.|Siguranță. Se propun oprire de categoria 1, STO pe două canale, frână pe Z, limite software și fizice și supraveghere prin scanner. Se urmărește PL d, categoria 3.')
put(126,f'unde: μ = {g(p.mu,5)} provine din fișă. Valorile orientative se găsesc în A11, coloana „Valoare”. Se adoptă g = 9,81 m/s². Rezistențele constante din fișă sunt {g(p.F0Y)} N pe Y și {g(p.F0X)} N pe X. Masele în mișcare rezultă din §2.1.')
put(169,f'Pentru cursa de {g(p.hZ)} m se adoptă adaosuri de 0,15 m la L și 0,10 m la Lc. Rezultă L = {g(v.L_surub*1000)} mm și Lc = {g(v.Lc_mm)} mm. În A5, rândul {z.tip}, se citesc dr = {g(z.dr)} mm, Ca = {z.Ca} N, C₀a = {z.C0a} N și η = {g(z.eta)}.')
put(172,f'Pentru produsul diametru–turație se verifică {test(v.d0n,70000,0)} mm·rot/min. Conform A5, rândul încastrat–rezemat, se folosesc coeficienții fn = 18,9 și fk = 20,4.')
put(206,f'unde: pasul de {y.P} mm și diametrul de fund de {g(y.surub.dr)} mm provin din A5, rândul {y.surub.tip}. Se determină lungimile în funcție de cursă.')
put(214,f'unde: SY = {g(p.SY)} m provine din fișă. Adaosurile adoptate de 0,15 m și 0,10 m dau L = {g(y.L*1000)} mm și Lc = {g(y.Lc_mm)} mm. Se folosesc coeficienții de rezemare din A5, rândul încastrat–rezemat.')
put(241,f'unde: J′ = {g(y.surub["Jp_1e-4"],4)}·10⁻⁴ kg·m²/m provine din A5, rândul {y.surub.tip}. Pentru cupla elastică se adoptă Jc = {g(y.Jc*1e4,3)}·10⁻⁴ kg·m².')
put(254,'2.4.2. Axa Y — șurub cu bile')
put(256,f'Fișa impune o transmisie cremalieră–pinion (CP) pe X. Pentru geometriile din A7 se caută raportul maxim admis de plafonul de {g(v.n_lim)} rot/min. Se verifică forța admisă pe dinți și cuplul la ieșirea reductorului. La turații egale se preferă pinionul cu sarcina admisibilă mai mare.')
put(257,'Se determină turația pinionului la viteza liniară maximă.')
put(262,f'Raportul i = {x.i} este ales din lista pentru {steps} din A3. Se calculează raza redusă la arborele motorului.')
tab=b[266]
while len(tab.findall(W+'tr'))<len(x.candidates)+1:tab.append(cp(tab.findall(W+'tr')[-1]))
while len(tab.findall(W+'tr'))>len(x.candidates)+1:tab.remove(tab.findall(W+'tr')[-1])
write(tab.find(W+'tr').find(W+'tc').find(W+'p'),'m / z')
for tr,can in zip(tab.findall(W+'tr')[1:],x.candidates):
 for tc,value in zip(tr.findall(W+'tc'),[can.mmod[1:]+' / '+str(can.z),str(can.dp_mm),f(can.nr,1),str(can.i),f(can.nmot,0),f(can.rred*1000)]):write(tc.find(W+'p'),value)
put(268,f'Pentru {x.pinion}, diametrul primitiv este {x.dp_mm} mm. Cu {rp} și i = {x.i} se obține {test(x.nmot,v.n_lim,0)} rot/min. Se adoptă ηc = 0,95 din A7, în intervalul 0,94–0,97 din A11, rândul „randament, cremalieră–pinion”. Din A3, randamentul reductorului este {g(x.eta_red)}. Randamentul total este {g(x.eta,5)}.')
put(270,'Se adoptă o rezervă de 20 % pentru șocurile la inversarea sensului.')
put(272,'Pe fiecare dintre cele șase faze orizontale, sensul transferului de energie determină semnul cuplului și modul de aplicare a randamentului.')
drop(279 if rp=='RP-060' else 278)
put(280,f'Pentru {rp} cu {steps}, jocul din A3 produce o abatere de {test(joc,p.ds,4)} mm. La inversare se adaugă jocul dintre pinion și cremalieră.')
put(285,'Din numărul de dinți se determină frecvența de angrenare. Lungimea cremalierei include marja de oprire pe ambele capete.')
put(288,f'unde: z = {x.z} provine din lista A7, poziția {x.pinion}, iar marja pe capăt de {f(s.X.allowance)} m rezultă din §5.4. Lungimea utilă de {g(d.rack,5)} m se completează cu spațiul de montaj pentru angrenare și tampoane.')
put(297,f'unde: ρ = 7850 kg/m³ este constanta de material adoptată pentru oțel, iar lățimea de {g(x.b_pinion*1000)} mm este cea modelată. Se adoptă Jc = {g(x.Jc*1e4)}·10⁻⁴ kg·m². Inerțiile de la ieșire se împart la i².')
put(318,f'Pe Y, {y.surub.tip} se antrenează direct. La sarcină, masa de {g(v.mSY_piesa)} kg se raportează prin raza redusă de {f(y.rred*1000,4)} mm.')
put(322,f'Pe X, masa de {g(v.mSX_piesa)} kg se raportează la arborele motorului prin pinionul {x.pinion} și reductorul {rp} cu i = {x.i}.')
put(340,'La frânarea coborârii cu piesă se folosește semnul forței din tabelul 2.1.')
put(344,'La frânare, cuplul dinamic își schimbă semnul.')
put(361,f'Pe Y, randamentul șurubului în regim motor este {g(y.eta)}.')
put(366,'Pe X se includ pierderile din angrenaj și din reductor.')
# Motor selection and thermal checks
thermal=('La peste 40 °C se cere confirmarea de la producător. Factorul 0,9 este doar orientativ.' if p.Tamb>40 else 'Se interpolează liniar între valorile A1 la 30 și 40 °C.' if p.Tamb>30 and p.Tamb<40 else 'Se folosesc condițiile termice din A1.')
put(397,f'unde: Mech rezultă din §2.6. Pentru {g(p.Tamb)} °C se folosește kamb = {g(v.kamb,4)}. {thermal} Din A1, rândul {v.motZ.tip}, se citește MN = {g(v.motZ.MN)} N·m.')
for a,start,end,hot in [('Z',390,393,399),('Y',412,416,420),('X',426,430,434)]:
 ma=m[a]
 cand=v['cand'+a]
 idx=next(j for j,c in enumerate(cand) if c.m.tip==motor(a).tip)
 subset=cand[:max(idx+1,2 if a=='Z' else 3)]
 shown=2 if a=='Z' else 3
 put(start,f'Pe {a} se cer Mech = {f(ma.rms)} N·m, Mmax = {f(ma.peak)} N·m și {f(ma.speed,0)} rot/min. Se folosesc inerțiile din A1, coloana Jr. Formulele următoare corespund în ordine motoarelor '+', '.join(c.m.tip for c in subset[-shown:])+'.')
 put(end,'Rapoartele Jext/Jr sunt '+', '.join(c.m.tip+' ('+f(c.rap)+')' for c in subset)+f'. Pentru {motor(a).tip} se verifică {test(ma.ratio,10)}. '+('Se cer revizuiri pentru '+', '.join(ma.faults)+'.' if ma.faults else 'Motorul respectă criteriile verificate.'))
 if a!='Z':put(hot-2,f'În gol, Jext = {f(v["Jext_"+a+"_gol"]*1e4,3)}·10⁻⁴ kg·m². Pentru {motor(a).tip}, la {g(p.Tamb)} °C se verifică Mech ≤ kamb·MN prin comparația {test(ma.rms,ma.permitted,3)} N·m.')
 put(hot,f'Motorul {a} utilizează {f(ma.load,1)} % din cuplul nominal și {f(ma.hot,1)} % din cuplul permis la {g(p.Tamb)} °C.')
put(400,'Se verifică suprasarcina motorului ales.')
summary('Tabelul 3.2. Solicitările motoarelor în regimul de lucru',[['Axa','Motor','Mech [N·m]','Mmax [N·m]','n [rot/min]','Jext/Jr','Mech/MN']]+[[a,motor(a).tip,f(m[a].rms),f(m[a].peak),f(m[a].speed,0),f(m[a].ratio),f(m[a].load,0)+' %'] for a in axes])
summary('Tabelul 3.3. Verificarea reductorului pe X',[['Axa','Reductor','i','Mout [N·m]','1,2·Mout [N·m]','Mmax [N·m]','Utilizare'],['X',rp,str(x.i),f(x.Mout_peak),f(x.Mout_peak_12),str(d.rp.Mmax),f(d.util,1)+' %']])
put(463,f'Axa X deplasează {g(v.mSX_piesa)} kg la {f(s.X.speed,3)} m/s și cere un vârf de {f(m.X.peak)} N·m, la circa {f(x.nmot,0)} rot/min. La plafonul adoptat de 600 rot/min pentru comparația cu un motor pas cu pas, raportul dintre vitezele de rotație este {f(d.step.factor)}. Inerția reflectată variază aproximativ cu pătratul acestui factor, de la {f(v.Jext_X*1e4)} la {f(d.step.inertia,1)}·10⁻⁴ kg·m². Pentru comparație, A2 indică 4,8·10⁻⁴ kg·m² pentru rotorul MPP-34-120. Reacția de poziție permite supravegherea urmăririi. Jocul la inversare se măsoară la cărucior.')
drop(464,465)
put(471,f'Pe Y se verifică motorul {v.motY.tip}.')
put(475,f'Pe X se verifică motorul {v.motX.tip}.')


# Common DC bus, feedback and bill of materials
put(491,f'unde: FG = {g(v.FG_piesa)} N rezultă din §2.2, iar viteza de coborâre este {f(s.Z.speed,4)} m/s. Limita următoare se referă numai la coborârea pe Z.')
put(493,f'Magistrala comună are tensiunea de {B.bus} V conform A8. Se adaugă energia cinetică a celor două axe orizontale.')
put(499,f'Se consideră două frânări pe fiecare axă orizontală, la masa cu piesă. Energia de {f(v.Ebr_tot)} J se raportează la durata de {g(v.Tc)} s.')
put(501,f'Axa Z cedează circa {f(v.Egen_Z_tot,0)} J. Puterea medie totală la frânare este de {f(v.Pbr_med,1)} W. În A8, rândul {conv("Z").tip}, convertorul are chopper cu rezistor intern de {conv("Z").Pbr_W} W. Pentru magistrala comună se verifică suprapunerea frânării axelor orizontale.')
br=f'Pe X se estimează {f(max(0,v.Pbr_X))} W, iar pe Y {f(v.Pbr_Y)} W. Vârful simultan de {f(B.pxy)} W se compară cu {f(v.Pgen_max_Z)} W pe Z. Pentru dimensionare se folosesc {f(B.power)} W. '
if B.R:
 br+=f'Se propune un rezistor extern de {B.R} Ω, minimum {B.rating} W (poz. 29). În regimul de lucru se verifică {B.rating} ≥ {f(v.Pbr_med,1)} W ✓, {B.rmin} ≤ {B.R}'+(f' ≤ {int(B.rmax)}' if B.rmax is not None else '')+f' Ω ✓ și {B.bus}²/{B.R} = {f(B.pulse)} ≥ {f(B.power)} W ✓.'
else:br+='Nicio valoare disponibilă nu respectă intervalul admis. Se revizuiește modulul de frânare.'
put(503,br+' Limita inferioară este cea mai restrictivă dintre valorile Rmin din A8 pentru modulele alese. Conectarea comună, pragul de comutație, puterea pe impuls și regimul de avarie se confirmă pentru modulul de rețea.')
put(505,'Se adoptă encodere absolute EA-20-12 din A10, cu 1 048 576 poziții pe rotație și 4096 ture. Pasul maxim admis pentru măsurare este o cincime din toleranța de poziționare.')
put(515,f'unde: E = 2,1·10¹¹ N/m² este constanta de material adoptată pentru oțel, iar secțiunile rezultă din diametrele de fund din A5. La L = {g(y.L*1000)} mm pe Y și {g(v.L_surub*1000)} mm pe Z se obțin alungirile '+', '.join(a+' — '+test(s[a].elong,p.ds,5)+' mm' for a in 'YZ')+'. Rezoluțiile sunt '+', '.join(a+' — '+f(v['dsr_'+a]*1e5,3)+'·10⁻⁵ mm' for a in axes)+'. '+('Toate respectă limita de ' if max(v['dsr_'+a] for a in axes)<=v.ds_rez_cerut else 'Nu toate respectă limita de ')+g(v.ds_rez_cerut,5)+' mm. Se verifică și jocurile mecanice.')
cell(4,1,'reductor planetar X');cell(4,2,f'{rp}, i = {x.i}, {steps}')
cell(5,1,'pinion X');cell(5,4,'1')
cell(10,1,'modul de rețea cu filtru EMC')
cell(11,1,'module de axă');cell(11,4,'3')
for k,val in enumerate(['12','cremalieră X',x.mmod,'L utilă = '+g(d.rack,5)+' m','1']):cell(12,k,val)
cell(27,1,'contactor principal cu contact auxiliar de diagnoză, treapta a doua după 1,5 s')
b[523].append(cp(b[523].findall(W+'tr')[12]))
for k,val in enumerate(['29','rezistor de frânare extern',str(B.R)+' Ω' if B.R else 'de redimensionat','≥ '+str(B.rating)+' W','1']):cell(29,k,val)
# Motion control
sy=d.sync
put(527,f'PLC-ul de mișcare de la poz. 14 transmite referințele de poziție către cele trei module prin EtherCAT. HMI-ul permite alegerea rețetei. Circuitul de siguranță este independent de interfața operatorului. Conveiorul confirmă oprirea și prezența piesei în A, iar stația de paletizare confirmă locul liber în B. Pentru dimensionarea independentă a axei Y se folosește durata de {g(p.tY)} s.')
put(530,f'unde: SY = {g(p.SY)} m și tY = {g(p.tY)} s provin din fișă. În regim sincronizat, durata ambelor profiluri este max(tX, tY) = {g(sy.time)} s. Pe Y, vmax = 3·SY/(2·t) = {f(sy.v,4)} m/s și a = 9·SY/(2·t²) = {f(sy.a,4)} m/s². Pe X se obțin {f(sy.vx,4)} m/s și {f(sy.ax,4)} m/s². Rezultanta accelerațiilor este {test(sy.result,p.aadm,3)} m/s².')
put(532,f'Se propun benzi de 1,5 kHz pentru curent și 20–40 Hz pentru poziție. Pentru buclele de viteză se pornește de la 150–250 Hz pe Z, 150–200 Hz pe Y și 100–150 Hz pe X. Rapoartele Jext/Jr sunt {f(m.Z.ratio)} pe Z, {f(m.Y.ratio)} pe Y și {f(m.X.ratio)} pe X.|Se aplică anticiparea vitezei și a accelerației și autoreglarea cu piesă și în gol. Se limitează variația accelerației la racordarea rampelor. Benzile se ajustează după măsurarea frecvențelor proprii și a răspunsului la treaptă.')
put(536,f'Ciclul pornește cu Z la cota de transport. După confirmarea piesei în A, Z coboară și se activează vacuumul. Se verifică priza în intervalul de {g(p.tp)} s. Z urcă, X și Y transferă piesa în B, iar Z coboară numai după confirmarea locului liber. Urmează eliberarea în {g(p.tp)} s, ridicarea și revenirea în A.|Mișcarea orizontală cere Z sus. Lipsa vacuumului, pierderea confirmării de poziție sau depășirea timpului blochează tranziția. La defect se cere oprirea controlată și se menține priza dacă este posibil. Reluarea cere eliminarea cauzei și o comandă nouă.|Intrările DI0–DI15 preiau în ordine referințele X, Y, Z, piesă în A, conveior oprit, B liber, vacuum suficient, piesă eliberată, presiune disponibilă, frână Z confirmată, pornire, oprire, mod automat, confirmare defect, sistem de siguranță disponibil și feedback contactor.|Ieșirile DO0–DO9 comandă vacuumul, suflarea, oprirea conveiorului, autorizarea avansului, ocuparea B, confirmarea depunerii, lămpile verde, galbenă și roșie și avertizorul sonor. DO10–DO15 rămân disponibile. Modulul Z comandă frâna.|Prin EtherCAT circulă comenzile, stările, pozițiile cerute și reale, vitezele, cuplurile, erorile de urmărire și codurile de defect. Circuitul de siguranță preia opririle de urgență, ușa, scannerul, cele șase limitatoare, validarea manuală și resetarea. Comandă SS1, STO pe două canale și contactorul de la poz. 27.')
put(540,f'La punerea în funcțiune fiecare axă caută lent senzorul inductiv și identifică impulsul de zero sau marcajul echivalent al encoderului absolut. La repornire se confirmă poziția memorată. Rețeta include coordonatele A și B, cota de transport, cursa Z de {g(p.hZ)} m și pauzele de câte {g(p.tp)} s. Se calculează distanțele de frânare în ordinea Z, Y și X.')
put(544,'unde: vitezele și accelerațiile de profil rezultă din tabelul 1.2. Frânarea normală începe în interiorul cursei. În avarie, înainte de STO, se consideră sarcina maximă, fără ajutorul frecării. După STO nu se mai contează pe cuplul motorului.')
drop(*range(545,551))
before(f'Pe X, convertorul permite {f(s.X.A)} N·m. Reductorul {rp} admite {d.rp.Mmax} N·m la ieșire (A3). În modelul din §6.1 se limitează cuplul la cea mai mică valoare permisă de motor, convertor, reductor și dantură.')
eq('Mlim,X ≤ ',(str(d.rp.Mmax),f'{x.i} · {g(x.eta_red)}'),f'      Mlim,X adoptat = {g(s.X.torque,4)} N·m')
def acc(a):
 t=s[a]
 top=g(t.torque,5) if not t.gravity else '('+g(t.torque,5)+' − '+f(t.gravity,5)+')'
 eq('aqs,'+a+' = ',(top+' · '+f(t.r*1000,5)+' · 10⁻³',f(t.J*10000,5)+' · 10⁻⁴'),' ≈ '+f(t.acc,4)+' m/s²')
acc('X')
before(f'La ieșire rezultă {test(s.X.out,d.rp.Mmax,3)} N·m. Pe Y și Z se aplică limitele de vârf din A1 și A8, cu verificarea sarcinii axiale. '+join(lambda a:f'Pe {a}, {conv(a).tip} permite {g(conv(a).Imax)} A, iar constanta motorului {motor(a).tip} este {g(motor(a).kM,4)} N·m/A.'))
acc('Y')
before(f'Pe Z, ansamblul încărcat are {g(v.mSZ_piesa_fara)} kg, iar contragreutatea {g(v.mcw)} kg. În sensul defavorabil se scade conservator cuplul de menținere pentru dezechilibrul maxim.')
eq('Mhold = ',(f'{g(v.FG_piesa,4)} · {f(s.Z.r*1000,5)} · 10⁻³',g(z.eta)),f' ≈ {f(s.Z.gravity,5)} N·m')
acc('Z')
before('unde: razele reduse și inerțiile cu piesă provin din tabelul 2.5. La antrenare directă, F = 2π·η·M/P. La antrenare inversă se adoptă același randament și se verifică F = 2π·M/(η·P), cu pașii și randamentele din A5.')
for a in 'YZ':
 t=s[a]
 before(f'Pe {a}, la {g(t.torque,4)} N·m rezultă {f(t.force,0)} N în sens direct și {f(t.reverse,0)} N în sens invers. Verificările cu valoarea mai mare dau {test(t.reverse,t.stat,0)} N la sarcina statică și {test(t.reverse,t.buckle,0)} N la flambaj.')
eq('sfr = ',('vmax²','2 · aqs'),'     scap = sfr + 0,030 m')
for a in 'XYZ':
 t=s[a]
 eq('sfr,'+a+' = ',(f(t.speed,6)+'²','2 · '+f(t.acc,5)),f' ≈ {f(t.distance,4)} m,    scap,{a} ≈ {f(t.margin,4)} m')
before(f'Se adoptă o rezervă de 30 mm pe capăt și se rotunjește în sus la centimetru. Pe X se obțin {f(s.X.allowance)} m pe capăt și Lcrem = {g(p.SX,5)} + 2·{f(s.X.allowance)} = {g(d.rack,5)} m.')
for a in 'YZ':
 t=s[a]
 L=y.L if a=='Y' else v.L_surub
 before(f'Pe {a}, șurubul de {g(L*1000)} mm are un adaos geometric de {f(t.free,3)} m pe capăt. La viteza de dimensionare se verifică {test(t.margin,t.free,4)} m.')
 if t.restricted:
  before(f'Pe {a}, viteza maximă nu poate fi menținută până la limitator. Se impune o limită supravegheată în zona de capăt, în ambele sensuri.')
  eq('vlim,'+a+f' = √(2 · {f(t.acc,4)} · ({f(t.free,3)} − 0,030)) ≈ {f(t.vmax,4)} m/s')
  eq('scap,'+a+' = ',(f(t.cap)+'²','2 · '+f(t.acc,4)),f' + 0,030 ≈ {test(t.used,t.free,4)} m')
  before(f'În zona finală de {f(t.zone,4)} m se impune cel mult {f(t.cap)} m/s. Pentru a atinge acest plafon, profilul independent necesită {f(t.slow,4)} m de decelerare înainte de intrarea în zonă.'+(f' În mers sincronizat, maximul pe Y este {test(sy.v,t.cap,4)} m/s.' if a=='Y' else ''))
 else:before(f'Marja rotunjită pe {a} este {f(t.allowance)} m. Se păstrează rezemarea încastrat–rezemat.')
put(551,'Controlul poziției și vitezei la capăt trebuie să fie independent de comanda normală. La probe se confirmă timpul de reacție, cursa efectivă disponibilă după montarea piulițelor și lagărelor și distanța de oprire cu sarcină. Dacă spațiul este insuficient se reduc vitezele sau se revizuiește geometria. În avarie, prehensorul poate pierde piesa. Se verifică retenția și protecția zonei de cădere.')


# Equipment protection and conclusions

put(554,f'Pentru {v.alim_txt}, curentul de linie calculat este de {f(v.I_linie)} A. Protecția de intrare se verifică pentru curentul de pornire și secțiunea cablurilor. Se prevăd filtru EMC, supravegherea I²t și sonde PTC. Se propun praguri de urmărire de 3 mm pe X și 2 mm pe Y și Z.|Curentul maxim motor/convertor rezultă din A1 și A8. '+join(lambda a:f'Pe {a}, {motor(a).tip} admite {g(motor(a).Imax)} A, iar {conv(a).tip} admite {g(conv(a).Imax)} A.')+' Se determină cuplul electric pe X.')
put(556,'Pe X și Y se raportează cuplurile electrice disponibile la vârfurile din ciclul de lucru.')
put(559,'Se propune un prag normal de 1,5·Mmax. Valorile de calcul sunt prezentate în ordinea Z, Y și X.')
put(563,'unde: factorul de 1,5 este adoptat pentru regimul normal. Se verifică ieșirea reductorului X la pragul propus.')
put(565,f'La ieșirea reductorului rezultă {test(v.Mout_lim_X,d.rp.Mmax)} N·m. Pragurile normale, plafonate de limitele componentelor, sunt '+', '.join(a+' — '+f(s[a].normal)+' N·m' for a in axes)+'. La oprirea de avarie înainte de STO se folosesc separat '+', '.join(a+' — '+g(s[a].torque,4)+' N·m' for a in axes)+'. Se verifică regimul generator, energia pe impuls și retenția piesei. Se lubrifiază cremaliera și se supraveghează uzura pinionului. Pentru proba frânei Z se adoptă factorul 1,3.')
put(569,f'La întreruperea alimentării, masa suspendată de {g(v.mSZ_piesa_fara)} kg tinde să coboare față de contragreutatea de {g(v.mcw)} kg. Frâna oferă {g(v.motZ.Mfr)} N·m pentru un necesar static de {f(D.Mhold_p,3)} N·m.'+(f' Rezerva statică este de {f(v.motZ.Mfr/D.Mhold_p)} ori.' if D.Mhold_p>0 else '')+' Se verifică separat închiderea frânei și retenția vacuumului.')
put(571,'Evaluarea după ISO 12100 consideră riscurile de impact, strivire și cădere. Se aplică principiile ISO 10218-1/-2 și EN 60204-1. Se urmărește PL d, categoria 3, conform ISO 13849-1, cu validarea funcțiilor de siguranță. Se calculează energia cinetică la viteza maximă.')
timing=(f'Pe X, la {g(d.ss)} m/s², timpul cinematic este {f(s.X.speed,5)}/{g(d.ss)} ≈ {f(d.ssTime)} s'+(' < 1,0 s ✓.' if d.ssTime<1 else ' ≥ 1,0 s. Temporizarea trebuie revizuită.') if d.ssTime else 'Pe X nu rezultă o rampă de oprire admisibilă.')
put(573,f'Energia cinetică este de {f(v.Ekin_X,0)} J pe X și {f(v.Ekin_Y,0)} J pe Y. Oprirea de categoria 1 inițiază SS1 la cel mult {g(p.aadm)} m/s². După confirmarea opririi și închiderea frânei Z, se comandă STO pe două canale. Termenul propus pentru STO este 1,0 s. Contactorul principal de la poz. 27 se deschide la 1,5 s de la cerere.|'+timing+' La probe se includ întârzierile, rampa celorlalte axe și timpul de închidere a frânei, precum și reacția la lipsa confirmării.|Scannerul conform IEC 61496-3 folosește două câmpuri, de avertizare și de protecție. Gardul are ușă interblocată. Limita software comandă oprirea înaintea capătului de cursă. La limitatorul fizic se solicită oprirea de avarie din §5.4. Funcțiile SS1 și STO se verifică potrivit IEC 61800-5-2.|În mod manual, panoul de la poz. 28 permite mișcarea numai cu acționare menținută. SLS limitează viteza la 250 mm/s. Turația pe Z se determină din pasul șurubului.')
put(578,f'Pragurile echivalente rotunjite sunt {f(v.SLS_n_Z,0)} rot/min pe Z, {f(v.SLS_nmot,0)} rot/min pe Y și {f(v.SLS_nmot_X,0)} rot/min pe X. La parametrizare se respectă valoarea exactă de 250 mm/s, inclusiv pentru rezultanta mișcărilor simultane. Resetarea manuală din exteriorul zonei periculoase nu repornește ciclul.')
put(580,'Figura 6.1. Secvența propusă de siguranță. După oprire se activează STO în cel mult 1,0 s. Contactorul se deschide la 1,5 s.')
def conclusion(a):
 t=m[a]
 return f'Pe {a}, {motor(a).tip} de {g(motor(a).PN_kW)} kW'+(' cu frână' if a=='Z' else '')+f' și {conv(a).tip} acționează transmisia prin {t.drive}. La {f(t.speed,0)} rot/min se cer Mech = {f(t.rms)} N·m și Mmax = {f(t.peak)} N·m. Raportul Jext/Jr este {f(t.ratio)}.'
put(582,'|'.join(conclusion(a) for a in axes))
notes=[]
if v.mcw:
 notes.append(f'Cu α = {g(p.alpha)}, contragreutatea adaugă {g(v.mcw)} kg masei accelerate. Cuplul de menținere cu piesă trece de la {f(v.Mhold_fara)} la {f(D.Mhold_p)} N·m. În calculul comparativ, Mech trece de la {f(v.Mech_fara)} la {f(m.Z.rms)} N·m.')
else:notes.append(f'Pe Z nu se folosește contragreutate. Pentru frână se cer {f(1.5*D.Mhold_p)} N·m cu rezervă.')
alt=next((c for c in reversed(y.candidates) if c.P<y.P and not c.ok),None)
why=f'Pe Y, pentru pasul de {y.P} mm se verifică {test(y.ns,y.ncr_adm,0)} rot/min față de limita critică.'
if alt:why+=f' Pentru {alt.sc.tip} ar fi necesari {f(alt.ns,0)} rot/min, cu plafon de selecție de {g(v.n_lim)} rot/min și limită critică de {f(alt.ncr_adm,0)} rot/min.'
notes.append(why)
notes.append(f'Pe X, la i = {x.i} se verifică {test(x.nmot,v.n_lim,0)} rot/min. Rezerva pe dinți este de {f(d.reserve,1)} ori, iar cu rezerva de cuplu inclusă se utilizează {f(d.util,1)} % din maximul reductorului. Lungimea utilă a cremalierei este de {g(d.rack,5)} m. Șuruburile au {g(v.L_surub*1000)} mm pe Z și {g(y.L*1000)} mm pe Y.')
notes.append(' '.join(f'Pe {a}, motorul mai mic {m[a].previous.name} ar avea raportul inerțiilor {f(m[a].previous.ratio)}, peste pragul de 10.' for a in axes if m[a].previous and m[a].previous.ratio>10))
for a in 'YZ':
 if s[a].restricted:notes.append(f'Pe {a}, menținerea lungimii șurubului impune limitarea vitezei la {f(s[a].cap)} m/s în zona de capăt.')
notes.append(f'La {g(p.Tamb)} °C se aplică factorul termic {g(v.kamb,3)}. Puterea instalată este de {g(v.Pinst)} kW, puterea mecanică medie de {f(v.Pmed_tot,0)} W și necesarul aparent de {f(v.S_aparent/1000)} kVA. Durata de {g(v.Tc)} s corespunde unei productivități de {f(v.N_cicluri,0)} cicluri/h.')
if d.issues:notes.append('Configurația este provizorie. Trebuie revizuite următoarele condiții — '+', '.join(d.issues)+'.')
put(583,'|'.join(t for t in notes if t))
c=d.scenario
if c.t>0:
 verdict=' '.join(f'Pe {a.a}, accelerația este {test(a.acc,p.aadm,3)} m/s², iar turația motorului este {test(a.rpm,motor(a.a).nN,0)} rot/min.' for a in c.axes)
 verdict+=f' Pe Y se verifică și limita șurubului, {test(c.axes[1].rpm,y.ncr_adm,0)} rot/min.'
 verdict+=' '+('Verificările cinematice individuale permit continuarea studiului. Se reiau calculele dinamice.' if all(a.ok for a in c.axes) else 'Ținta nu poate fi atinsă cu aceste limite. Se revizuiesc profilurile și transmisiile care depășesc pragurile.')
else:verdict='Mișcările verticale și pauzele epuizează timpul disponibil. Se impune modificarea secvenței ciclului.'
put(588,verdict+f' Dimensionarea rămâne pentru ciclul de {g(v.Tc)} s. Pe stand se verifică răspunsul la treaptă, temperatura motorului Z după o oră, repetabilitatea, frânarea la sarcină și secvența SS1–STO.')
put(595,'6. ISO 12100, ISO 10218-1 și ISO 10218-2, ISO 13849-1, EN 60204-1, IEC 61800-5-2 și IEC 61496-3. Standarde pentru analiza riscului, robotul industrial și echipamentul de protecție.')
put(596,'7. Catalogul didactic din anexa A a Îndrumarului AETRI, secțiunile A1, A2, A3, A5, A7, A8, A10 și A11.')

# Short captions and sources for successive equations
for i,text in {
38:'Pentru transfer și revenire se ia durata mai mare dintre tX și tY. Durata ciclului se calculează prin adaptarea relației (1.1) din Îndrumar.',
41:'Numărul de cicluri pe oră rezultă din durata unui ciclu.',
46:'La întoarcerea în gol se include și timpul de prindere.',
92:'Masa contragreutății rezultă din gradul de echilibrare din fișă.',
94:'La mersul în gol se însumează masele puse în mișcare pe Z.',
104:'Pe X se deplasează grinda împreună cu ansamblul Y–Z. Se determină mai întâi masa în gol.',
113:'În gol, masa piesei este zero.',
118:'Pe Y, frecarea este singura rezistență statică în direcția mișcării. Se începe cu mersul în gol.',
122:'Pe X se aplică aceeași relație pentru revenirea în gol.',
131:'Pe Y se determină forța de inerție la revenire și la transfer.',
134:'Pe X se calculează forța de inerție în gol și cu piesă.',
140:'La coborârea cu piesă se verifică frânarea în regim generator.',
142:'Ciclul începe cu accelerarea la coborârea în gol.',
151:'Pe X se calculează forța în timpul accelerării cu piesă.',
170:'Se verifică produsul dintre diametrul nominal și turație.',
219:'Rezerva de turație este diferența dintre limita admisă și turația necesară.',
221:'Se determină limita admisă pentru șurubul ales.',
231:'Se calculează sarcina medie cubică pe fazele de mișcare.',
234:'Se exprimă durabilitatea în rotații.',
238:'Inerțiile transmisiei se raportează la arborele motorului.',
239:'Inerția șurubului se calculează din inerția specifică și lungimea sa.',
243:'Se reduce masa în translație la arborele șurubului.',
245:'La revenire se scade masa piesei.',
252:'În gol, inerția exterioară scade odată cu masa deplasată.',
292:'Inerția pinionului se calculează în jurul axei cilindrului.',
294:'Se determină inerția masei în translație cu piesă și în gol.',
299:'Contribuția masei în translație se reduce la arborele motorului.',
315:'Din inerția totală se scad inerțiile rotorului și frânei.',
363:'Pe Y se adună cuplul de sarcină și cel de accelerare a pieselor rotative.',
368:'Pe X se adaugă cuplul dinamic al pieselor rotative.',
395:'Se verifică încălzirea pe întregul ciclu.',
408:'Puterea de vârf rezultă din cuplul maxim și viteza unghiulară.',
483:'La coborâre se însumează energia potențială disponibilă și energia cinetică a maselor aflate în translație.',
485:'Se repetă estimarea pentru coborârea fără piesă.',
495:'Se calculează apoi energia cinetică a ansamblului Y.',
}.items():put(i,text)
for i in [96,101,106]:put(i,f'La transfer se adaugă masa piesei de {g(p.mp)} kg.')
for i,a in [(120,'Y'),(124,'X')]:put(i,f'Pe {a}, greutatea piesei mărește frecarea pe ghidaje în timpul transferului.')
put(44,'Din ciclogramă se determină durata menținerii sarcinii în timpul transferului.')
put(99,'Axa Y deplasează căruciorul propriu și ansamblul Z. Se calculează mai întâi masa în gol.')
put(109,f'Masa de echilibrare de {g(v.mcw)} kg se include în ansamblul mobil pe Y și X.' if v.mcw else 'Pentru α = 0, masa contragreutății este nulă pe toate axele.')
put(149,'Pe axele orizontale, greutatea nu are componentă în direcția deplasării. Se calculează forța pe Y la accelerarea cu piesă.')
put(182,'Pentru durabilitatea șurubului Z se determină turația medie din cele patru curse și perioadele de staționare.')
put(191,'Se calculează inerția șurubului Z din lungimea sa și inerția pe metru.')
put(282,'Avansul la o rotație a motorului se obține împărțind circumferința primitivă a pinionului la raportul reductorului.')
put(333,'Cuplul de inerție al pieselor rotative își schimbă semnul între accelerare și frânare. Valorile se calculează în ordinea Z, Y și X.')
put(338,'Pe Z, la accelerarea în sus cu piesă, motorul antrenează sarcina.')
put(350,'La staționare, motorul Z compensează dezechilibrul static. Se verifică menținerea cu piesă și în gol.')
put(354,'Cuplul echivalent pe Z include cele 12 porțiuni de mișcare și cele două perioade de menținere.')
put(374,'Pe Y, cuplul echivalent include cele șase faze ale deplasărilor orizontale.')
put(376,'Pe X, cuplul echivalent se determină din diagrama pe ciclul complet.')
put(381,'Se estimează puterile de vârf la organul de lucru, în ordinea Z, Y și X, incluzând pierderile de transmisie.')
put(388,f'Pe Z se verifică încălzirea, suprasarcina, viteza, inerția și frâna. Cuplul static de {f(D.Mhold_p,3)} N·m se majorează cu factorul adoptat de 1,5.')
put(394,'Motorul ales se verifică pe diagrama de sarcină conform pasului 3.2 din Îndrumar.')
put(403,f'Turația de lucru se compară cu turația nominală din A1, rândul {v.motZ.tip}. Rezultă {test(v.ns,v.motZ.nN,0)} rot/min.')
put(404,f'Cu piesă, raportul inerțiilor este {test(m.Z.ratio,10)}. Se repetă calculul în gol.')
put(407,f'Pentru frână se verifică {test(1.5*D.Mhold_p,v.motZ.Mfr)} N·m conform A1, rândul {v.motZ.tip}, coloana Mfr.')
put(489,'În timpul coborârii cu piesă se estimează puterea corespunzătoare greutății neechilibrate.')
put(517,'Puterea aparentă necesară se estimează din puterea instalată și coeficienții de utilizare.')
put(567,f'Cuplul de probă este de {f(1.3*D.Mhold_p,3)} N·m. Frâna motorului Z asigură {g(v.motZ.Mfr)} N·m. Se calculează sarcina statică la pierderea tensiunii.')
if not v.mcw:
 cell(8,1,'echilibrare fără contragreutate')
 cell(8,2,'α = 0')
 cell(8,3,'fără cablu și rolă')

for i,a in [(53,'Z'),(62,'Y'),(71,'X')]:
 put(i,'Pe axa '+a+', accelerarea ocupă prima treime a mișcării.')
 put(i+2,'Viteza maximă se deduce din aria trapezului.')
 put(i+4,'Se calculează panta rampei de accelerare.')
 put(i+6,'Se verifică durata minimă la accelerația admisă.')
put(439,f'Pentru {rp} se verifică gradul de utilizare la sarcina echivalentă și la vârf cu rezervă, față de limitele MN și Mmax din A3.')
put(521,f'unde: S = {f(v.S_aparent,0)} VA rezultă din bilanțul de putere. Alimentarea de {v.alim_txt} provine din fișă. Se propune un modul de rețea de {g(v.modul_retea_kW)} kW, cu filtru EMC, sursă de 24 V și cabluri ecranate flexibile.')
put(519,'unde: puterea instalată este suma puterilor nominale din tabelul 3.1. Se adoptă randamentul global 0,85, factorul de putere 0,9 și coeficientul de simultaneitate 0,7.')
for i,source in {
47:f'tX = {g(p.tX)} s, tY = {g(p.tY)} s și tp = {g(p.tp)} s sunt timpii din fișă.',
116:'g = 9,81 m/s² este constanta gravitațională adoptată, iar dezechilibrul rezultă din §2.1.',
136:'masele rezultă din §2.1, iar accelerațiile provin din tabelul 1.2, rândurile Z, Y și X.',
178:'se adoptă coeficientul de siguranță 2 la flambaj.',
284:'encoderul din A10, rândul EA-20-12, oferă 1 048 576 poziții pe rotație.',
311:'razele reduse rezultă din §2.4, iar vitezele din tabelul 1.2.',
336:'inerțiile rotorului și frânei se preiau din A1, tabelul constantelor, rândurile '+', '.join(motor(a).tip for a in axes)+'.',
384:'forțele maxime rezultă din tabelele 2.1 și 2.2, iar randamentele din §2.4.',
478:'pentru curentul de vârf se adoptă rezerva de 20 %. Constantele kM provin din A1, rândurile '+', '.join(motor(a).tip for a in axes)+'.',
510:f'avansurile sunt {g(z.P)} mm pe Z, {g(y.P)} mm pe Y și {f(x.depl_rot,5)} mm pe X. Rezoluția encoderului se preia din A10, rândul EA-20-12.',
577:'limita de viteză adoptată pentru reglajul manual este de 250 mm/s.'
}.items():
 if not txt(b[i].getnext()).startswith('unde:'):b[i].addnext(write(cp(b[50]),'unde: '+source))
for i in [266,328]:
 for row in b[i].findall(W+'tr')[:-1]:
  for paragraph in row.iter(W+'p'):
   pr=paragraph.find(W+'pPr')
   if pr is not None:E.SubElement(pr,W+'keepNext')
for i in [20,32,82,146,155,210,266,328,348,372,452,523,598]:
 if not b[i].findall(W+'tr'):raise ValueError(f'Tabelul {i} nu conține rânduri.')


counts={}
for i,p in enumerate(b):
 if p.getparent() is None or p.tag!=W+'p':continue
 m=p.find('.//'+M+'oMath')
 if m is None:continue
 c=1 if i<87 else 2 if i<386 else 3 if i<461 else 4 if i<525 else 5 if i<552 else 6 if i<581 else 'C'
 counts[c]=counts.get(c,0)+1
 rr=E.SubElement(m,M+'r');E.SubElement(E.SubElement(rr,M+'rPr'),M+'nor')
 E.SubElement(rr,M+'t').text=' ('+str(c)+'.'+str(counts[c])+')'
for i,p in enumerate(extra,6):
 m=p.find('.//'+M+'oMath')
 rr=E.SubElement(m,M+'r');E.SubElement(E.SubElement(rr,M+'rPr'),M+'nor')
 E.SubElement(rr,M+'t').text=' (5.'+str(i)+')'
for t in r.iter(W+'tr'):
 pr=t.find(W+'trPr')
 if pr is None:pr=E.SubElement(t,W+'trPr')
 E.SubElement(pr,W+'cantSplit')
for p in r.find(W+'body'):
 if p.tag!=W+'p':continue
 if p.find('.//'+W+'drawing') is not None or txt(p).startswith('Tabelul ') and len(txt(p))<115:
  pr=p.find(W+'pPr')
  if pr is not None:E.SubElement(pr,W+'keepNext')
for i in [597]:
 E.SubElement(b[i].find(W+'pPr'),W+'pageBreakBefore')
# Ensure all added fractions are complete before committing the new package.
for frac in r.iter(M+'f'):
 for part in ('num','den'):
  if not txt(frac.find(M+part)).strip():raise ValueError('Fracție incompletă')
body=' '.join(txt(a) for a in b[18:])
if re.search(r'NaN|Infinity|undefined|AT10|\bcurea\b',body):raise ValueError('Text incompatibil cu configurația CP–ȘB–ȘB')
tmp=path.with_suffix('.portal.tmp')
with ZipFile(tmp,'w',ZIP_DEFLATED) as out:
 for k in archive.namelist():
  out.writestr(k,E.tostring(r,encoding='UTF-8',xml_declaration=True,standalone=True) if k=='word/document.xml' else archive.read(k))
archive.close()
os.replace(tmp,path)
