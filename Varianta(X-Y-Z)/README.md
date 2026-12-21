# Robot portal X–Y–Z · Generator AETRI

Generatorul citește o fișă de variantă, calculează mișcarea, sarcinile și dimensionarea acționărilor, apoi produce nota explicativă Word cu tabele și grafice. Comenzile din acest ghid se rulează din directorul `Varianta(X-Y-Z)`.

## Combinații acceptate

Ordinea coloanelor este X, Y, Z. `CP` înseamnă cremalieră–pinion, `CD` curea dințată, iar `SB` șurub cu bile. În cod și în jurnal, CP apare ca `CR`.

| X | Y | Z | Exemple și acoperire |
|---|---|---|---|
| CP | CD | SB | [12](Lucrare/Varianta%2012/README.md) · calcul mixt, selecția curelei pe Y și verificarea preciziei |
| CP | SB | SB | [15](Lucrare/Varianta%2015/README.md) și [18](Lucrare/Varianta%2018/README.md) · cremalieră pe X și două șuruburi |
| CD | SB | SB | [16](Lucrare/Varianta%2016/README.md) și [17](Lucrare/Varianta%2017/README.md) · curea pe X, inclusiv exemplu la 230 V |
| CD | CD | SB | Fluxul inițial cu două curele. Graficele au test automat. Documentul complet necesită reverificare pentru datele noi. |

X acceptă CP sau CD, Y acceptă CD sau SB, iar Z acceptă numai SB. O combinație acceptată poate depăși limitele catalogului pentru anumite mase, curse sau durate.

## Instalare

Mediul folosit pentru generarea documentelor este Windows cu PowerShell, Node.js cu npm, Python 3 și Word desktop. Folosește o versiune recentă de Node.js compatibilă cu pachetele din `generator/package-lock.json`. Schemele folosesc fonturile Arial și Arial Bold.

```powershell
npm ci --prefix generator
python -m pip install numpy matplotlib Pillow lxml
```

## Generare

1. Completează [fișa principală](Lucrare/varianta.csv) după [ghidul câmpurilor](Lucrare/README.md). Verifică numărul, componentele, temperatura și alimentarea.
2. Închide documentul destinație în Word. Salvează separat modificările manuale pe care dorești să le păstrezi.
3. Pentru fișa principală folosește explicit calea ei.

```powershell
node generator/generate.js --data Lucrare/varianta.csv
```

Pentru a reface o variantă din fișa deja salvată în subfolder, folosește numărul ei.

```powershell
node generator/generate.js 12
```

**Ordinea surselor contează.** Comanda numerică preferă fișa din subfolder dacă numărul coincide. Urmează CSV-ul principal cu același număr, apoi registrul intern. Dacă tocmai ai schimbat CSV-ul principal, folosește `--data`.

Rezultatele se scriu în `Lucrare/Varianta N/`. Vei găsi fișa, documentul Word, ciclograma și diagramele de sarcină. Unele configurații generează și cele trei scheme. Exportă PDF-ul din Word după regenerare. Un PDF rămas dintr-o rulare anterioară poate conține alte valori.

### Fără actualizarea cuprinsului în Word

```powershell
$env:XYZ_SKIP_WORD = '1'
try {
    node generator/generate.js --data Lucrare/varianta.csv
} finally {
    Remove-Item Env:XYZ_SKIP_WORD
}
```

La deschiderea documentului actualizează întregul cuprins în Word și verifică paginarea.

## Verificare

```powershell
node generator/check_mixed.js
node generator/check_plots.js
```

Primul test pornește de la varianta 12 înregistrată și modifică masa, cursa, durata și toleranța. Al doilea verifică datele graficelor pentru cele patru combinații. Mesajul `ALL CHECKS PASSED` privește concordanța documentului cu generatorul. Verifică separat fișa profesorului, criteriile de selecție, marjele de oprire și concluziile.

[Structura generatorului](generator/README.md) · [Catalog și registre](generator/data/README.md) · [Grafice și scheme](generator/images/README.md)
