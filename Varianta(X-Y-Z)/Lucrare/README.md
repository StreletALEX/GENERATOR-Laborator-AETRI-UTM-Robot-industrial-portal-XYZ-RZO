# Fișele și rezultatele XYZ

[Înapoi la ghidul XYZ](../README.md)

Editează [varianta.csv](varianta.csv) pentru o fișă nouă. Folosește câte o pereche `cheie,valoare` pe linie, fără antet. Liniile goale și comentariile care încep cu `#` sunt ignorate. Este acceptată o virgulă la sfârșitul rândului. Păstrează scrierea cheilor din exemplu și folosește punct pentru zecimale.

## Câmpuri

| Cheie | Semnificație | Unitate |
|---|---|---|
| `varianta` | Numărul fișei, întreg pozitiv | — |
| `Mp`, `Mg` | Masa piesei și a prehensorului | kg |
| `sx`, `sy`, `sz` | Cursele X, Y și Z | m |
| `tx`, `ty`, `tz` | Durata mișcării pe fiecare axă | s |
| `Mx`, `My`, `Mz` | Masele cărucioarelor și ale saniei | kg |
| `F0x`, `F0y`, `F0z` | Rezistențele constante | N |
| `a` | Gradul de echilibrare α pe Z | 0…1 |
| `μ` sau `?` | Coeficientul de frecare | — |
| `Tp` | Durata unei pauze de prindere sau eliberare | s |
| `Aadm` | Accelerația admisă la prehensor | m/s² |
| `S` | Modulul toleranței de repetabilitate | mm |
| `Lh` | Durata de viață cerută | h |
| `Tamb` | Temperatura maximă a mediului | °C |
| `alimentare` sau `alimintarea` | 230 monofazat sau 400 trifazat | V |
| `comp x`, `comp y`, `comp z` | Codul transmisiei pe fiecare axă | [combinații acceptate](../README.md) |

Pentru varianta 12, rândurile de transmisie sunt următoarele. Ordinea rândurilor nu influențează asocierea axelor.

```csv
comp x,CP
comp y,CD
comp z,SB
```

Completează explicit toate cele trei rânduri. Când lipsesc, valorile implicite sunt CD pe X, CD pe Y și SB pe Z. Fișierele mai vechi pot folosi CR pentru CP.

## Fișiere de păstrat

- `Proiect_Varianta20_verificat.docx` este șablonul de lucru. Modificarea structurii lui poate afecta identificarea formulelor și tabelelor.
- Îndrumarul AETRI și exemplul rezolvat servesc verificării tehnice.
- Fiecare subfolder conține propria fișă. Comanda numerică o preferă dacă numărul este corect. Fișele din [12](Varianta%2012/README.md), [15](Varianta%2015/README.md), [16](Varianta%2016/README.md), [17](Varianta%2017/README.md) și [18](Varianta%2018/README.md) au instrucțiuni locale.

Rulează din directorul XYZ `node generator/generate.js --data Lucrare/varianta.csv`. Comanda actualizează registrul și poate suprascrie fișa și rezultatele cu același număr. Dacă Word ține documentul blocat, închide-l și reia generarea. Dacă lipsește șablonul într-un director personalizat, verifică `LUCRARE_DIR`.
