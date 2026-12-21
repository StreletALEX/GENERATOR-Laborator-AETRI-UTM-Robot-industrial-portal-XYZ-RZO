const {selection,cycle,checks,drive,fmt:f}=require('./report');
module.exports=function report(v,t){
 const {inp:p,axX:X,axY:Y,surub:z,D}=v;
 const axes=['Z','Y','X'], put=(i,s)=>{t[i]=()=>s};
 put(547,`unde: Mech rezultă din §2.6. Pentru Tamb = ${f(p.Tamb)} °C se aplică factorul termic ${f(v.kamb,3)} conform A1. Cuplul nominal al motorului ${v.motZ.tip} este ${f(v.motZ.MN)} N·m.`);
 const each=fn=>axes.map(fn).join(' ');
 const rpm=a=>a==='Z'?v.ns:v['ax'+a].nmot;
 const ratio=a=>v['Jext_'+a]*1e4/v['mot'+a]['Jr_1e-4'];
 const test=(x,y,n=2)=>f(x,n)+(x<=y?' ≤ ':' > ')+f(y,n);
 const reducer=(a,A)=>`Pe ${a}, reductorul RP-060${(a==='Y'&&v.mixedStudy?v.mixedStudy.reduced:A.ds_joc_std>p.ds)?'-R':''} cu i = ${A.i} are randamentul ${f(A.eta_red)}. Cu rezerva de 20 %, cuplul maxim la ieșire este ${test(A.Mout_peak_12,30)} N·m. Cuplul echivalent este ${test(A.Mout_ech,18)} N·m, iar turația de intrare este ${test(A.nmot,6000,0)} rot/min.`;
 const belt=(a,A)=>{
  const b=A.belt[A.belt_ales];
  return `Pe ${a}, cureaua ${A.belt_ales} are lățimea de ${b.b} mm. Forța de calcul este ${test(A.F_belt_min,b.Fadm,1)} N. La mijlocul cursei, frecvența proprie este de ${f(b.fe_mid,1)} Hz. ${b.fe_mid<15?'Rigiditatea este insuficientă și transmisia trebuie redimensionată.':b.fe_mid<30?'Valoarea este sub pragul recomandat de 30 Hz. Se verifică stabilizarea la poziționare și se limitează banda de reglare.':'Valoarea atinge pragul de 30 Hz.'}`;
 };
 put(25,'Nota urmează structura Îndrumarului AETRI. Datele de intrare provin din fișa individuală, iar parametrii componentelor provin din anexa A. În formule se afișează valori rotunjite. Parametrii adoptați pentru proiectare se verifică la punerea în funcțiune.');
 put(36,`La A, axa Z coboară în gol, prehensorul prinde piesa și Z o ridică. Axele X și Y pornesc simultan și parcurg cursele în ${f(p.tX)} s și respectiv ${f(p.tY)} s. După oprirea ambelor axe, Z coboară la B. Urmează eliberarea, ridicarea în gol și revenirea simultană pe X și Y. Prinderea și eliberarea durează fiecare ${f(p.tp)} s.`);
 put(97,axes.map(a=>`${a} — ${test(v['kin'+a].tmin,p['t'+a],3)} s`).join(', ')+'. În fiecare pereche se compară timpul minim al profilului cu timpul din fișă.');
 put(104,`La pornirea simultană, componentele ortogonale ale accelerației sunt ${f(v.kinX.a,3)} m/s² pe X și ${f(v.kinY.a,3)} m/s² pe Y. Rezultanta este ${test(v.a_rez,p.aadm,3)} m/s². Limita pe fiecare axă se verifică separat, conform fișei.`);
 put(143,`Greutatea neechilibrată se obține scăzând masa contragreutății (${f(v.mcw)} kg) din masa ansamblului vertical, apoi înmulțind cu g = 9,81 m/s². Sarcina suplimentară datorată piesei este`);
 put(146,`Diferența dintre cele două stări este greutatea piesei de ${f(p.mp)} kg. Pe axele orizontale greutatea contribuie la reacțiunea normală a ghidajelor.`);
 put(176,each(a=>`Pe ${a}, forța dinamică la accelerare este ${f(v['Fdin'+a+'_gol'],1)} N în gol și ${f(v['Fdin'+a+'_piesa'],1)} N cu piesă.`));
 put(190,`Semnul forței se raportează la sensul deplasării. La coborârea în gol, în faza de accelerare rezultă ${f(v.F_Z.cob_gol_acc,1)} N. Termenul gravitațional intră cu semn negativ, iar frecarea se opune mișcării.`);
 put(197,`Forța maximă la accelerare cu piesă este suma rezistenței la deplasare și a forței dinamice. Tabelul 2.2 cuprinde fazele de dus și întoarcere pe fiecare axă.`);
 put(203,'Pentru alegerea pasului se rezervă 5 % din turația nominală a motorului.');
 for(const [x,id] of [[X,383],[Y,309]]) if(x.tip==='CD') put(id,'La mijlocul cursei, cele două ramuri ale curelei '+x.belt_ales+' au lungimi egale. Rigiditățile lor sunt');
 put(206,`La viteza de ${f(v.kinZ.vmax,5)} m/s și limita de ${f(v.n_lim,0)} rot/min, se determină pasul minim în milimetri, apoi turația pentru șurubul ${z.tip}.`);
 put(211,`Pentru șurubul ${z.tip} din A5, turația necesară este ${test(v.ns,v.n_lim,0)} rot/min. Raza de raportare se calculează din pasul exprimat în metri.`);
 put(223,`Produsul dintre diametrul nominal și turație este ${test(v.d0n,70000,0)} mm·rot/min. Pentru rezemarea încastrat–rezemat se folosește coeficientul 18,9 din A5.`);
 put(226,`Diametrul la fundul filetului este ${f(z.dr)} mm, iar distanța dintre lagăre este ${f(v.Lc_mm)} mm. Turația admisă reprezintă 80 % din turația critică.`);
 put(229,`Verificarea la turație dă ${test(v.ns,v.ncr_adm,0)} rot/min. Forța critică de flambaj se determină cu coeficientul 20,4 din A5.`);
 put(234,`La flambaj se verifică ${test(v.Fmax_Z,v.Fk_adm,1)} N. Urmează verificarea statică, pentru care se aplică factorul de siguranță 2.`);
 put(237,`Pentru ${z.tip}, C₀a = ${z.C0a} N. Verificarea statică dă ${test(v.Fmax_Z,v.C0a_adm,1)} N.`);
 put(251,`Capacitatea dinamică este ${z.Ca} N. Durata cerută și durata calculată se compară astfel — ${test(p.Lh,v.L10h_Z,0)} h.`);
 put(255,`Inerția specifică a șurubului este ${f(z['Jp_1e-4'],3)}·10⁻⁴ kg·m²/m. Cupla are inerția adoptată de ${f(v.Jc*1e4)}·10⁻⁴ kg·m². Pentru reducerea maselor se folosește raza de ${f(v.rred_Z*1000,4)} mm.`);
 put(260,`Pentru masa cu piesă de ${v.mSZ_piesa} kg și masa în gol de ${v.mSZ_gol} kg se folosește aceeași rază de raportare, deoarece pasul este constant.`);
 if(Y.tip==='SB'){
  put(262,'Turația cerută pentru fiecare pas rezultă din viteza maximă pe Y. Tabelul 2.3 include și verificarea turației critice.');
  put(265,`La viteza de ${f(v.kinY.vmax,4)} m/s, primul calcul folosește pasul de ${Y.pitchExamples[0].P} mm. Urmează pașii de ${Y.pitchExamples[1].P} și ${Y.pitchExamples[2].P} mm. ${Y.ales.ok?'Se alege':'Niciun pas nu satisface toate limitele de turație. Pentru analiza neconformității se evaluează'} șurubul ${Y.surub.tip} (A5).`);
  put(277,`Pentru cursa de ${f(p.SY)} m, lungimea totală include un adaos de 0,15 m pentru piuliță, lagăre și capete.`);
  put(281,`Pasul folosit în calcul este ${Y.P} mm. Distanța dintre lagăre rezultă din cursa utilă și adaosul de 0,10 m.`);
  put(287,`Se verifică produsul diametru–turație, ${test(Y.d0n,70000,0)} mm·rot/min. Pentru rezemarea încastrat–rezemat, turația critică se determină cu diametrul la fundul filetului de ${f(Y.surub.dr)} mm.`);
  put(290,'Rezerva de turație este diferența dintre limita de 80 % din turația critică și turația de lucru.');
  put(291,'O valoare negativă indică depășirea limitei.');
  put(297,`Cu distanța între lagăre de ${f(Y.Lc_mm)} mm, condiția la turație este ${test(Y.ns,Y.ncr_adm,1)} rot/min. ${Y.ns>Y.ncr_adm?'Șurubul este analizat provizoriu. Rezemarea sau profilul de mișcare trebuie revizuit.':''} Urmează calculul la flambaj.`);
  put(301,`Forța maximă se verifică la flambaj, ${test(v.Fmax_Y,Y.Fk_adm,1)} N, și la încărcare statică.`);
  put(306,`Condiția statică este ${test(v.Fmax_Y,Y.C0a_adm,1)} N. Turația medie include ambele deplasări și pauzele ciclului.`);
  put(319,`Pentru ${Y.surub.tip}, capacitatea dinamică este ${Y.surub.Ca} N. Cu sarcina medie cubică de ${f(Y.Fm,2)} N și turația medie de ${f(Y.nm,2)} rot/min, durabilitatea cerută se verifică prin relația ${test(p.Lh,Y.L10h,0)} h.`);
  put(333,'La antrenarea directă, inerția rotativă a transmisiei este suma inerțiilor șurubului și cuplei. Se adaugă contribuția masei în translație.');
  put(338,'Inerția exterioară rotorului se determină pentru ambele stări de încărcare.');
  put(344,`Pe Y, raza de raportare este ${f(Y.rred*1000,4)} mm. În lipsa reductorului, raportul de transmitere este 1.`);
 }else{
  put(277,`Pentru roata cu ${Y.z_ales} dinți și pasul de 10 mm, raportul ales este ${Y.i}. Diferența dintre limita de turație și turația motorului exprimă rezerva disponibilă.`);
  put(281,`Pentru axa Y se utilizează ${drive(v,'Y')}. Cuplul la ieșire se calculează din forța tangențială și raza roții.`);
  put(287,`Forța de vârf pe Y este ${f(v.Fmax_Y)} N. Cuplul echivalent se calculează din cele șase faze de mișcare și durata ciclului.`);
  put(290,reducer('Y',Y)+' Se calculează apoi abaterea datorată jocului.');
  put(297,`Jocul standard produce o deplasare de ${f(Y.ds_joc_std,4)} mm, iar cel redus de ${f(Y.ds_joc_R,4)} mm. Toleranța cerută este ±${f(p.ds)} mm.`);
  put(301,'Pentru alegerea lățimii se verifică forța admisă, rigiditatea la capete și frecvența proprie la mijlocul cursei.');
  put(319,`Rigiditatea specifică a curelei ${Y.belt_ales} este ${f(Y.belt[Y.belt_ales].csp)}·10⁶ N. Ramurile sunt egale la mijlocul cursei.`);
  put(320,belt('Y',Y));put(338,`Masa curelei este de ${f(Y.mcurea,3)} kg. Inerția roților se calculează pentru diametrul primitiv de ${f(Y.dp)} mm.`);
  put(344,`Inerția roților și a curelei se reduce la arborele motorului prin împărțire la ${Y.i}². Cupla se include conform relației (2.14).`);
 }
 put(346,`Fișa prevede pe axa X o transmisie prin ${X.tip==='CR'?'cremalieră cu pinion':'curea dințată'}. La viteza de ${f(v.kinX.vmax,4)} m/s, selecția ține seama de limita de ${v.n_lim} rot/min și de raporturile disponibile în catalogul A3.`);
 put(350,X.tip==='CR'?'Turația motorului și rezerva față de limita de selecție sunt date de relațiile următoare.':'Se calculează turația roții și turația motorului pentru raportul selectat.');
 put(358,`Diametrul primitiv este ${f(X.dp,2)} mm, iar raportul ales este ${X.i}. Turația motorului se verifică prin relația ${test(X.nmot,v.n_lim,1)} rot/min.`);
 put(362,`Pe X se folosește ${drive(v,'X')}. Randamentul total este ${f(X.eta,5)}. Cuplul de ieșire se calculează la forța maximă de ${f(v.Fmax_X)} N.`);
 put(368,'Pentru cuplul echivalent se folosesc cele șase faze ale deplasărilor orizontale, cu semnul și randamentul corespunzătoare sensului transferului de energie.');
 put(371,reducer('X',X));
 if(X.tip==='CR'){
  put(372,`Pinionul ${X.pinion} admite o forță tangențială de ${X.Ft_adm} N (A7). Se aplică factorul de sarcină 1,3.`);
  put(375,`Verificarea dinților dă ${test(X.F_13,X.Ft_adm)} N. Se determină apoi deplasarea liniară datorată jocului reductorului.`);
  put(380,`Pentru reductorul standard, abaterea din joc este ${test(X.ds_joc_std,p.ds,4)} mm. Pentru jocul redus rezultă ${test(X.ds_joc_R,p.ds,4)} mm. La aceste valori se adaugă jocul angrenajului.`);
  put(395,`Pinionul se modelează ca cilindru de oțel cu diametrul de ${X.dp_mm} mm și lățimea adoptată de ${f(X.b_pinion*1000)} mm.`);
 }else{
  const chosen=X.belt_ales, alt=X.trial, bx=X.belt[chosen], ba=X.belt[alt], status=X.beltStatus;
  const verdict=b=>b.Fadm<X.F_belt_min?'nu rezistă la forța de calcul':b.fe_mid<15?'nu atinge frecvența minimă de 15 Hz':b.fe_mid<30?'este admisibilă cu măsuri de reglare, dar nu atinge pragul recomandat de 30 Hz':'îndeplinește ambele criterii';
  put(375,`Se verifică forța admisibilă și rigiditatea ramurilor în paralel, c = cₛₚ·(1/L₁ + 1/L₂). Masa cu piesă este ${f(X.m_piesa)} kg. Pentru ${alt}, 1,3·Fmax = ${test(X.F_belt_min,ba.Fadm,1)} N. Pentru ${chosen} rezultă ${test(X.F_belt_min,bx.Fadm,1)} N. La capătul cursei (L₁ < L₂), L₁ = ${f(X.L1_end)} m și L₂ = Sₓ + L₁ = ${f(X.L2_end,4)} m. Pentru ${alt}, c = ${f(ba.csp)}·10⁶·(1/${f(X.L1_end)} + 1/${f(X.L2_end,4)}) = ${f(ba.c_capat/1e6,3)}·10⁶ N/m, iar fₑ = √(${f(ba.c_capat/1e6,3)}·10⁶/${f(X.m_piesa)})/(2π) = ${f(ba.fe_capat)} Hz. Pentru ${chosen} se obțin valorile următoare.`);
  put(380,`La capătul cursei, frecvența proprie este de ${f(ba.fe_capat)} Hz pentru ${alt} și de ${f(bx.fe_capat)} Hz pentru ${chosen}. Alegerea se face la mijlocul cursei (L₁ = L₂), unde rigiditatea este minimă. Cele două ramuri au împreună ${f(X.span,4)} m.`);
  put(383,`Pentru ${alt}, cu rigiditatea specifică ${f(ba.csp)}·10⁶ N, rezultă`);
  put(388,`La mijloc, ${alt} ${verdict(ba)}. Se verifică apoi ${chosen}, cu rigiditatea specifică ${f(bx.csp)}·10⁶ N.`);
  put(393,!status.valid?`${chosen} ${verdict(bx)}. Transmisia trebuie redimensionată.`:status.manual?`Modelul impus ${chosen} ${verdict(bx)}.`:`Se alege ${chosen}, cea mai îngustă curea din catalog care suportă forța de calcul și asigură cel puțin 15 Hz la mijlocul cursei. `+(ba.b>bx.b?`Lățimea de ${ba.b} mm a curelei ${alt} ar crește rigiditatea, dar nu este necesară pentru a îndeplini aceste două condiții.`:`Cureaua mai îngustă ${alt} ${verdict(ba)}.`));
  put(394,status.valid?`La lățimea de ${bx.b} mm, forța admisibilă este de ${bx.Fadm} N. `+(bx.fe_mid<30?`Frecvența de ${f(bx.fe_mid)} Hz se află în intervalul 15–30 Hz admis pentru transport conform §2.6.2 din Îndrumar. Bucla de poziție se acordă pentru mijlocul cursei, cu compensare anticipativă (§5.2). Depunerea piesei începe după stabilizarea căruciorului.`:'Frecvența la mijlocul cursei satisface și pragul recomandat de 30 Hz.'):belt('X',X));
  put(406,`Roțile au diametrul primitiv de ${f(X.dp)} mm. Masa curelei este de ${f(X.mcurea,3)} kg. Cele două mase în translație sunt ${v.mSX_piesa} kg și ${v.mSX_gol} kg.`);
  put(412,`Inerția transmisiei, inclusiv cupla, redusă prin raportul ${X.i}, este ${f(X.Jtrans*1e4,4)}·10⁻⁴ kg·m².`);
 }

 put(414,`Cuplul datorat forței este F·rred/η la antrenare și F·rred·η la recuperare. Randamentele folosite sunt ${f(z.eta,4)} pe Z, ${f(Y.eta,4)} pe Y și ${f(X.eta,4)} pe X.`);
 put(422,'Accelerația unghiulară se obține împărțind accelerația liniară la raza de raportare a fiecărei axe. Turațiile de mai jos corespund vitezelor maxime ale profilului.');
 put(429,each(a=>`Pe ${a}, turația motorului este ${f(rpm(a),1)} rot/min.`));
 put(430,'În calculul inerțiilor se folosesc motoarele selectate în capitolul 3. Pentru Z se include și inerția discului de frână.');
 put(436,`Pe Z, șurubul și cupla sunt antrenate direct. Rotorul are inerția de ${f(v.motZ['Jr_1e-4'],3)}·10⁻⁴ kg·m², iar discul frânei de ${f(v.motZ['Jfr_1e-4'],3)}·10⁻⁴ kg·m².`);
 for(const [id,a] of [[437,'Y'],[444,'X']])put(id,`Axa ${a} cu piesă, pentru transmisia prin ${drive(v,a)}.`);
 put(451,each(a=>`Pe ${a}, rotorul ${v['mot'+a].tip} are Jr = ${f(v['mot'+a]['Jr_1e-4'],3)}·10⁻⁴ kg·m².`));
 put(452,'Tabelul 2.5. Inerțiile reduse la arborele motorului, în 10⁻⁴ kg·m², pentru configurația cu piesă');
 put(455,each(a=>`Pe ${a}, inerția exterioară cu piesă este ${f(v['Jext_'+a]*1e4,3)}·10⁻⁴ kg·m².`));
 put(465,`Pe Z se includ rotorul, frâna, cupla și șurubul. Pe Y și X se folosesc inerțiile rotative din tabelul 2.5. Contribuția maselor în translație este inclusă deja în forța dinamică.`);
 put(472,`Pe Z, raza de raportare este de ${f(v.rred_Z*1000,4)} mm și randamentul este ${z.eta.toString().replace('.',',')}. La frânarea coborârii cu piesă, forța este de ${f(v.F_Z.cob_piesa_frn,2)} N. Cuplul total cuprinde și termenul dinamic al pieselor rotative.`);
 put(487,`Pe Z, cuplurile de menținere corespund forțelor de ${f(v.FG_piesa)} N cu piesă și ${f(v.FG_gol)} N în gol. Fiecare stare durează în total ${f(v.thold_p)} s pe ciclu.`);
 put(493,`Cuplul echivalent include cele 12 faze de mișcare cu durata de ${f(v.ti_Z,4)} s fiecare și cele două intervale cumulate de menținere. Durata totală este de ${f(v.Tc)} s.`);
 put(494,`Pe Z, valoarea maximă în modul este ${f(D.Mmax_Z,3)} N·m. Pentru frâna de menținere se aplică factorul 1,5 din pasul 3.2.`);
 put(497,`Frâna motorului ${v.motZ.tip} trebuie să asigure cel puțin ${f(1.5*D.Mhold_p,3)} N·m. Catalogul A1 indică ${f(v.motZ.Mfr)} N·m.`);
 for(const [id,a] of [[504,'Y'],[511,'X']]){
  const A=v['ax'+a];
  put(id,`La accelerarea cu piesă pe ${a}, forța este ${f(v['Fmax_'+a],2)} N. Raza de raportare este ${f(A.rred*1000,4)} mm, randamentul total ${f(A.eta,5)}, iar cuplul dinamic al elementelor rotative ${f(D['MJ_'+a],3)} N·m.`);
 }
 put(512,`Tabelul 2.7. Cuplurile pe Y (${v.motY.tip}) și X (${v.motX.tip}) pe fazele ciclului`);
 put(521,`Fazele de mișcare durează ${f(Y.ti,4)} s pe Y și ${f(X.ti,4)} s pe X. În repaus, cuplul pe axele orizontale se consideră nul. Valorile de vârf sunt ${f(D.Mmax_Y,3)} N·m pe Y și ${f(D.Mmax_X,3)} N·m pe X.`);
 put(531,'Estimarea Fmax·S/t folosește viteza medie și omite pierderile. Comparând estimarea cu puterea de vârf Fmax·vmax/η, se obțin următoarele valori. '+each(a=>{
   const F=v['Fmax_'+a],S=a==='Z'?p.hZ:p['S'+a],eff=a==='Z'?z.eta:v['ax'+a].eta;
   return a+' — '+f(F*S/p['t'+a],0)+' W față de '+f(F*v['kin'+a].vmax/eff,0)+' W la vârf.';
 }));
 for(const [a,intro,after] of [['Z',537,542],['Y',566,573],['X',587,594]]){
  const m=v['mot'+a],list=selection(v,a);
  put(intro,`Pe ${a}, Mech = ${f(D['Mech_'+a],3)} N·m, Mmax = ${f(D['Mmax_'+a],3)} N·m și n = ${f(rpm(a),1)} rot/min. Rapoartele Jext/Jr se calculează în ordine pentru ${list.map(c=>c.m.tip).join(', ')}.`);
  put(after,list.map(c=>`${c.m.tip} — ${f(c.rap,2)} (${c.ok?'îndeplinește criteriile preselecției':'nu îndeplinește toate criteriile preselecției'}).`).join(' ')+` Pentru verificarea pe ciclu se folosește ${m.tip}, cu PN = ${f(m.PN_kW)} kW, MN = ${f(m.MN)} N·m, IN = ${f(m.IN)} A și Jr = ${f(m['Jr_1e-4'],3)}·10⁻⁴ kg·m² (A1). Raportul recomandat este de cel mult 10.`);
  if(a!=='Z'){
   put(a==='Y'?576:597,`În gol, inerția exterioară este ${f(v['Jext_'+a+'_gol']*1e4,3)}·10⁻⁴ kg·m². Verificarea termică pentru motorul ${m.tip} dă ${test(D['Mech_'+a],v.kamb*m.MN,3)} N·m. Gradul de încărcare este`);
   put(a==='Y'?582:603,`La turația de lucru se verifică ${test(rpm(a),m.nN,1)} rot/min. Raportul inerțiilor cu piesă este ${test(ratio(a),10)}. Puterea mecanică de vârf la motor rezultă din produsul cuplului maxim și al vitezei unghiulare.`);
   put(a==='Y'?585:606,`Motorul ${m.tip} are puterea nominală de ${f(m.PN_kW)} kW. Puterea de vârf calculată este de ${f(D['Pvarf_'+a],1)} W.`);
  }
 }
 put(556,`Cu piesă, raportul inerțiilor pe Z este ${test(ratio('Z'),10)}. În gol se obține`);
 put(607,reducer('X',X));put(612,'Rapoartele de mai sus exprimă utilizarea cuplului nominal și a celui de vârf al reductorului X.');
 put(613,Y.tip==='SB'?`Pe Y, șurubul este antrenat direct la ${f(Y.ns,1)} rot/min. Limita dată de turația critică este ${f(Y.ncr_adm,1)} rot/min.`:reducer('Y',Y));
 put(639,'Pentru sistemul de poziționare cu reacție se verifică separat încălzirea și suprasarcina. Pe axa X, produsul dintre cuplul echivalent și viteza unghiulară maximă are valoarea');
 put(642,'Acest produs este un reper de dimensionare. Puterea medie se obține din energia pe ciclu, iar alegerea convertorului se face după curenți și puterea motorului.');
 put(665,'Curentul echivalent se calculează din cuplul echivalent, iar curentul de vârf din cuplul maxim. Se aplică o rezervă de 20 % la vârf. Pe Z rezultă următorul cuplu disponibil.');
 put(668,each(a=>{
  const c=v['conv'+a],d=v['conv_ales_'+a],m=v['mot'+a];
  return `Pe ${a}, ${d.tip} cu ${m.tip} dă Iech = ${test(c.Iech,d.IN)} A, 1,2 Iv = ${test(c.Iv12,d.Imax)} A, PN = ${test(m.PN_kW,d.Pmotor_max_kW)} kW și 1,2 Mmax = ${test(1.2*D['Mmax_'+a],m.kM*d.Imax)} N·m.`;
 }));
 put(685,`Tensiunea circuitului intermediar este ${v.conv_ales_Z.Udc} V. Pe axele orizontale se estimează energia cinetică la începutul frânării. Pentru X, cu piesă, rezultă`);
 put(697,each(a=>`Pe ${a}, puterea medie estimată la frânare este ${test((a==='Z'?v.Egen_Z_tot:2*v['Ekin_'+a])/v.Tc,v['conv_ales_'+a].Pbr_W)} W.`)+' Pe X, la începutul frânării cu piesă, diferența dintre forța dinamică și frecare determină puterea mecanică.');
 put(700,`Pe Y, puterea estimată la frânare este ${f(v.Pbr_Y)} W. Vârful individual dominant este pe ${v.ax_guv}, cu ${f(v.Pgen_guv)} W. Pentru un circuit comun se verifică și suprapunerea fazelor de frânare.`);
 put(708,'Pe Y și X se folosește deplasarea liniară la o rotație a motorului.');
 put(711,`La 20 de biți, encoderul oferă 1 048 576 poziții pe rotație. Rezoluția cerută este de cel mult ${f(p.ds/5,4)} mm. Deplasarea pe rotație este ${f(z.P)} mm pe Z, ${f(v.depl_rot_Y,4)} mm pe Y și ${f(v.depl_rot_X,4)} mm pe X.`);
 put(712,`Pe X se estimează ${X.tip==='CR'?'abaterea produsă de jocul reductorului':'alungirea curelei la mijlocul cursei'}, iar pe Y, ${Y.tip==='SB'?'deformația axială a șurubului':'alungirea curelei la mijlocul cursei'}. Valorile se exprimă în milimetri.`);
 put(717,`Repetabilitatea cerută este ±${f(p.ds)} mm. Encoderul motorului nu măsoară direct abaterile mecanice ale căruciorului. Precizia se verifică după stabilizare și la inversarea sensului.`);
 put(731,'Controlerul de mișcare coordonează modulele de axă prin EtherCAT. X și Y pornesc simultan. Fiecare respectă profilul din fișă, iar coborârea începe după confirmarea ambelor poziții. Pentru comanda axei Y se folosesc viteza și accelerația următoare.');
 put(736,`Cursa Y este ${f(p.SY)} m, iar durata sa este ${f(p.tY)} s. Intervalul comun rezervat deplasării orizontale este ${f(Math.max(p.tX,p.tY))} s.`);
 put(738,'Reglarea în cascadă folosește bucle de curent, viteză și poziție. Se verifică stabilitatea cu piesă și în gol, la capete și la mijlocul cursei. '+[X,Y].map((A,i)=>A.tip==='CD'?`Pe ${'XY'[i]}, frecvența proprie la mijlocul cursei este ${f(A.belt[A.belt_ales].fe_mid)} Hz.`:A.tip==='CR'?'Pe X se verifică jocul la inversarea sensului.':'Pe Y se verifică rezerva față de turația critică.').join(' '));
 put(744,'Figura 5.2. Succesiunea stărilor în ciclul robotului portal.');
 put(753,'Distanțele de frânare la decelerația profilului sunt un sfert din cursa fiecărei axe. Pentru oprirea rapidă pe X se calculează mai întâi limita electrică de cuplu.');
 put(761,`În modelul de oprire, cuplul pe X este limitat la ${f(v.Mstop_X,3)} N·m, iar decelerația la ${f(p.aadm)} m/s². Se adaugă o rezervă preliminară de 30 mm pentru reacție și toleranțe.`);
 put(764,`Pe Y, la ${f(v.aqs_Y,3)} m/s² sunt necesari ${f(v.sfr_qs_Y,3)} m. Pe Z, la decelerația profilului, sunt necesari ${f(v.sfr_Z,3)} m. Spațiul liber la fiecare capăt trebuie verificat pe desen și prin măsurarea timpului de oprire. Adaosul la lungimea șurubului include și piulița și lagărele.`);
 put(767,each(a=>`Pe ${a}, curentul de vârf al motorului este ${f(v['mot'+a].Imax)} A, iar cel al convertorului ${v['conv_ales_'+a].Imax} A.`)+' Pentru motorul X, înainte de limitarea software, rezultă');
 put(775,`Cuplurile disponibile pe X și Y sunt ${f(v.kM_Imax_X)} și ${f(v.kM_Imax_Y)} N·m. Pentru protecția mecanică se verifică o limită de 1,5 ori cuplul de vârf din diagrama fiecărei axe.`);
 put(785,['X','Y'].map(a=>v['ax'+a].tip==='SB'?'Pe Y nu există reductor.':`Pe ${a}, cuplul la ieșire la această limită este ${test(v['Mout_lim_'+a],30)} N·m. ${v['Mout_lim_'+a]>30?'Limitarea propusă trebuie revizuită.':''}`).join(' ')+' Pentru testarea frânei Z se propune următorul cuplu.');
 put(788,`Cuplul de test este de ${f(v.test_fruna,3)} N·m, iar frâna are ${v.motZ.Mfr.toString().replace('.',',')} N·m. Cu piesa suspendată, cuplul static necesar este`);
 put(791,`La sarcină, frâna trebuie să mențină ansamblul vertical de ${f(v.mmort+p.mp)} kg, cu masa de echilibrare de ${f(v.mcw)} kg. Verificarea cu factorul de rezervă se găsește în §3.1.`);
 put(796,`Pe X se deplasează ${f(v.mSX_piesa)} kg cu viteza maximă de ${f(v.kinX.vmax,3)} m/s. Figura 6.1 prezintă funcțiile propuse de oprire controlată, inhibare a cuplului și supraveghere a accesului. Timpii de oprire și nivelul de performanță trebuie validați. Pentru deplasarea individuală cu 250 mm/s se calculează turația pe Z.`);
 put(799,'Pentru Y și X, deplasările pe rotație din §4.4 dau următoarele turații ale motoarelor.');
 put(804,'La deplasări simultane trebuie verificată și viteza rezultantă a prehensorului. Valorile calculate pentru axe individuale nu validează funcțiile de siguranță.');
 put(31,each(a=>`Axa ${a} folosește ${drive(v,a)}.`)+` Ansamblul vertical ${v.mcw?'include o contragreutate de '+f(v.mcw)+' kg':'funcționează fără contragreutate'}. Căruciorul Y transportă axa Z, iar grinda mobilă X transportă ansamblul Y–Z.`);
 put(53,`Durata deplasării orizontale este max(tX, tY) = ${f(Math.max(p.tX,p.tY))} s. Cu pauza de ${f(p.tp)} s se obțin ${f(v.thold_p)} s de menținere pentru fiecare stare de încărcare.`);
 put(55,`Profilul trapezoidal are trei intervale egale. Accelerația admisă este de ${f(p.aadm)} m/s², repetabilitatea cerută este ±${f(p.ds)} mm, iar durata de viață cerută este de ${p.Lh} h. Alimentarea este de ${v.alim_txt}, la temperatura ambiantă de ${p.Tamb} °C. Comanda coordonează deplasările și urmărește starea prehensorului. Frâna axei Z asigură menținerea sarcinii în repaus.`);
 put(120,`Masa saniei este ${p.mZ} kg, iar cea a prehensorului ${p.mg} kg. Coeficientul α = ${f(p.alpha)} corespunde unei mase de echilibrare de ${f(v.mcw)} kg. Piesa adaugă ${p.mp} kg la ridicare și la coborârea în B.`);
 put(127,`Masa căruciorului Y este ${p.mY} kg. La aceasta se adaugă ansamblul vertical de ${f(v.mSZ_gol)} kg în gol și ${f(v.mSZ_piesa)} kg cu piesă.`);
 put(135,v.mcw?`Masa de echilibrare de ${f(v.mcw)} kg este inclusă și în masele deplasate pe Y și X, deoarece mecanismul de echilibrare se deplasează odată cu axa Z.`:'Pentru α = 0, în masele în mișcare intră numai componentele mobile și, la transportul cu sarcină, piesa.');
 put(219,`La cursa de ${f(p.hZ)} m se adaugă 0,15 m pentru lungimea totală și 0,10 m pentru distanța dintre lagăre. Pentru ${z.tip}, catalogul A5 indică d₀ = ${z.d0} mm, dr = ${f(z.dr)} mm, Ca = ${z.Ca} N, C₀a = ${z.C0a} N și η = ${f(z.eta)}.`);
 if(Y.tip==='CD'){
  put(262,'Pentru transmisia prin curea dințată pe Y se calculează diametrul primitiv al roții.');
  put(265,`Roata aleasă are ${Y.z_ales} dinți și pasul de 10 mm, conform catalogului A6.`);
  put(269,`Turația motorului cu i = ${Y.i} și rezerva față de limita de selecție se calculează în continuare.`);
  put(291,`Jocul standard al reductorului este ${Y.rp_joc_std} arcmin. Abaterea liniară se calculează la raza primitivă a roții.`);
  put(294,`Pentru jocul redus de ${Y.rp_joc_R} arcmin se obține`);
  put(314,`Pentru lățimea aleasă (${Y.belt_ales}), rigiditatea și frecvența proprie sunt`);
 }
 if(X.tip==='CD'){
  put(395,Y.tip==='CD'?`Pentru ansamblul de pe X, masa celor două ramuri și inerția echivalentă la roată se calculează astfel.`:'Pe X, masa unei roți se determină din volumul cilindrului și densitatea oțelului.');
 }
 put(498,'Axa Y. Cuplul corespunzător forței de accelerare cu piesă, folosind randamentul transmisiei selectate.');
 put(505,'Axa X. Cuplul corespunzător forței de accelerare cu piesă, folosind randamentul total al transmisiei și reductorului.');
 put(636,`Puterea instalată este de ${f(v.Pinst,3)} kW, iar puterea mecanică medie este ${f(v.Pmed_tot,2)} W. Raportul celor două este ${f(v.rap_Pinst_Pmed)}. Bilanțul mecanic nu include pierderile electrice și consumul auxiliarelor.`);
 put(639,'Servomotoarele cu encodere absolute permit controlul poziției și al cuplului. Pe axa X se verifică rezerva motorului la suprasarcină după aplicarea factorului de 1,2.');
 put(642,`Rezerva este diferența dintre cuplul maxim al motorului ${v.motX.tip} și cuplul de vârf majorat. O valoare negativă impune redimensionarea motorului.`);
 put(742,`Secvența din figura 5.2 pornește la confirmarea prezenței piesei în A. Ridicarea este permisă după confirmarea vacuumului. Coborârea în B necesită confirmarea poziției ambelor axe și prezența paletei. Eliberarea se face la viteză zero, în pauza de ${f(p.tp)} s din ciclogramă. Intrările includ referințele, prezența, vacuumul, starea protecțiilor și comenzile operatorului. Ieșirile comandă prehensorul, conveiorul și semnalizarea.`);

 const issues=axes.map(a=>[a,checks(v,a)]).filter(([,q])=>q.length);
 put(808,each(a=>{
  const m=v['mot'+a];
  return `Pe ${a}, motorul ${m.tip} de ${f(m.PN_kW)} kW${a==='Z'?', echipat cu frână':''}, cu ${drive(v,a)} și convertor ${v['conv_ales_'+a].tip}, are Mech = ${test(D['Mech_'+a],v.kamb*m.MN,3)} N·m și Jext/Jr = ${f(ratio(a))}.`;
 }));
 put(809,`Ciclul de referință durează ${f(v.Tc)} s (${f(v.N_cicluri,0)} cicluri/h). Pe Z, frâna trebuie să asigure ${f(1.5*D.Mhold_p,3)} N·m cu rezervă. Pe Y, ${Y.tip==='SB'?`turația necesară de ${f(Y.ns,0)} rot/min se verifică față de limita critică admisă de ${f(Y.ncr_adm,0)} rot/min`:`rigiditatea curelei determină frecvența proprie de ${f(Y.belt[Y.belt_ales].fe_mid)} Hz la mijlocul cursei`}. Pe X, ${X.tip==='CR'?`jocul reductorului și sarcina pe dinți limitează alegerea pinionului`:`cureaua ${X.belt_ales} are frecvența proprie de ${f(X.fe_capat)} Hz la capăt și ${f(X.belt[X.belt_ales].fe_mid)} Hz la mijlocul cursei`}. Gradul de încărcare termică Mech/MN este ${axes.map(a=>f(100*D["Mech_"+a]/v["mot"+a].MN,1)+" % pe "+a).join(", ")}. Cuplul de vârf și raportul inerțiilor se verifică separat. ${issues.length?'Sunt necesare revizuiri pentru '+issues.map(([a,q])=>a+' ('+q.join(', ')+')').join(' și ')+'.':'Verificările de dimensionare trebuie completate prin probe pe stand.'}`);
 const {target,t:available,axes:xy}=cycle(v);
 put(810,`Scenariul cerut în concluziile Îndrumarului reduce durata ciclului cu 30 %. Ținta este 0,70 × ${f(v.Tc)} = ${f(target,4)} s. Menținând timpii pe Z și cele două pauze, pentru fiecare deplasare orizontală rămân (${f(target,4)} − 4 × ${f(p.tZ)} − 2 × ${f(p.tp)}) / 2 = ${f(available,5)} s. ${available>0?'Accelerația necesară pe X este':'Bugetul de timp este epuizat. Timpul minim de mișcare pe X este'}`);
 put(813,available>0?'Pentru aceeași durată, pe Y este necesară accelerația':'Timpul minim de mișcare pe Y este');
 const critical=xy[0].min>=xy[1].min?xy[0]:xy[1];
 const verdict=xy.map(b=>`Pe ${b.a}, accelerația este ${test(b.acc,p.aadm,3)} m/s² și turația motorului este ${test(b.rpm,v['mot'+b.a].nN,0)} rot/min.`);
 put(816,(available>0?verdict.join(' '):'Trebuie reduși timpii verticali sau pauzele înainte de a stabili profilul orizontal.')+` Axa ${critical.a} impune timpul minim orizontal cel mai mare, ${f(critical.min,3)} s, ținând seama de accelerația admisă și de turația nominală. ${available<critical.min?'Ținta nu este realizabilă cu aceste restricții. Se impune revizuirea secvenței ciclului și a profilurilor de mișcare.':'Pentru această țintă trebuie reverificate cuplurile, încălzirea și transmisiile.'} Calculele de dimensionare rămân cele pentru ${f(v.Tc)} s. Pe stand se vor verifica răspunsul la treaptă, temperatura motorului Z după o oră, distanțele de frânare și funcționarea STO.`);

 if(v.mixedStudy)require('./mixed_report')(v,t,put,f);
 if(v.beltStudy){
   if(!v.mcw){
     put(24,t[24]().replace(/Contragreutatea compensează.*$/,'Axa Z funcționează fără echilibrare mecanică (α = 0).'));
     put(107,'Conform relației (2.1) din Îndrumar, calculul maselor începe la prehensor și continuă cu axele Z, Y și X. Fiecare cărucior deplasează și ansamblul montat pe el.');
     put(108,'Sania verticală deplasează prehensorul și, la cursa de transport, piesa. Masa mobilă fără piesă se calculează astfel.');
     put(111,'Pentru α = 0, termenul de echilibrare este nul.');
     put(121,'Pe Y, masa mobilă în gol include căruciorul Y și întregul ansamblu vertical fără piesă.');
     put(137,'Pe Z, greutatea neechilibrată este greutatea întregii mase ridicate, conform relației (2.4) din Îndrumar.');
     put(143,'În lipsa echilibrării, motorul susține sania și prehensorul inclusiv la întoarcerea în gol.');
     put(676,t[676]().replace(', cu contragreutatea scăzută','').replace(', contragreutatea inclusă',''));
   }
   put(457,t[457]().replace('roți sau pinion','roți de curea'));
   put(746,'La punerea în funcțiune, pozițiile absolute se corelează cu senzorii de referință. Distanțele de frânare pentru profilurile nominale sunt calculate cu relația sfr = vmax²/(2a), în ordinea Z, Y, X.');
   const b=v.beltStudy, add=(id,text)=>put(id,t[id]()+' '+text);

   put(371,t[371]()+` Jocul standard de ${X.rp_joc_std}′ produce la roată Δs = (dₚ/2)·β = ${f(X.ds_joc_std,4)} mm, cu β în radiani.`+
     (b.reduced?` Se alege execuția cu joc redus de ${X.rp_joc_R}′, pentru care Δs = ${test(X.ds_joc_R,p.ds,4)} mm.`:' Jocul standard se încadrează în toleranța individuală.'));
   require('./belt_report')(v,t,put,add,f,ratio);
   if(issues.length)add(809,'Sunt necesare revizuiri pentru '+issues.map(([a,q])=>a+' ('+q.join(', ')+')').join(' și ')+'.');

 }
};
