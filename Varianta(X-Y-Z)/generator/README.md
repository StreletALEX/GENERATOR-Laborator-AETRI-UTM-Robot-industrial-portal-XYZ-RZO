# Codul generatorului XYZ

[Instalare și utilizare](../README.md) · [Formatul CSV](../Lucrare/README.md)

## De la fișă la document

1. `generate.js` primește un număr sau `--data` cu o cale CSV ori JSON. `variant_csv.js` normalizează cheile și codurile componentelor. După calculul inițial, generatorul salvează datele în [registru](data/README.md) și pregătește folderul rezultatului.
2. `compute.js` construiește rezultatele pe axe, inclusiv cinematica, forțele, transmisiile, inerțiile, motoarele și convertoarele. Funcția `plotData` furnizează seriile pentru [grafice](images/README.md).
3. `regen_images.js` produce imaginile. `templates.js`, `para_templates.js`, `para_partA.js`, `para_partB.js` și `tables.js` pregătesc conținutul. Modulele `report*.js` aplică textele, formulele și tabelele specifice selecției.
4. `apply.js` actualizează pachetul DOCX. `omml.js` construiește formule Word editabile. `extract.js` extrage unitățile rezultate, iar `verify_final.js` compară conținutul cu cel așteptat.
5. `portal_word.js` apelează postprocesarea Python pentru configurațiile cu două șuruburi. Pe Windows, `cache_contents.js` și `update_contents.ps1` folosesc Word pentru paginarea cuprinsului. `check_portal.js` verifică suplimentar configurația CP–SB–SB.

## Particularități pe transmisii

| X–Y–Z | Module și decizii |
|---|---|
| CP–CD–SB | `compute.js` construiește `mixedStudy`. `mixed_report.js` explică dimensionarea, precizia și oprirea. Selecția curelei Y depinde de forță și frecvență. Pentru utilizarea exclusivă a encoderului se adoptă o rezervă de 10% din toleranță. Dacă abaterea estimată depășește 90%, se include rigla liniară în schemă și lista de aparate. |
| CP–SB–SB | `portal_design.js` pregătește datele pentru `portal_word.py`. |
| CD–SB–SB | `beltStudy`, `belt_math.js`, `belt_report.js` și `belt_word.py` tratează cureaua de pe X și șuruburile de pe Y și Z. |
| CD–CD–SB | Se folosesc calculele pe axe și șablonul comun. Verifică separat schemele și explicațiile la schimbarea datelor. |

## Dezvoltare și verificări

Comenzile se rulează din directorul XYZ.

```powershell
node generator/check_mixed.js
node generator/check_plots.js
node generator/regen_images.js 12
node generator/generate.js 12
```

Pentru o formulă Word, `{3S/2t}` produce o fracție, `v_{max}` un indice și `10^{-4}` un exponent. Menține valorile numerice în calculul comun. Folosește rezultatele nerotunjite pentru selecție și rotunjește doar la afișare. Numărul de rânduri din tabele poate varia în funcție de candidați și de aparatele selectate.

Pentru teste într-un alt director, setează `LUCRARE_DIR` la o cale absolută care conține șablonul. Registrul și extragerile rămân în `generator/data`. Pentru o probă complet izolată folosește o copie a proiectului.
