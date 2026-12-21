# Varianta 16 · Robot portal XYZ

[Fișa locală](varianta.csv) · [Ghidul generatorului](../../README.md)

| Piesă | Alimentare | X | Y | Z |
|---|---|---|---|---|
| 6 kg | 3 × 400 V | Curea dințată (CD) | Șurub cu bile (SB) | Șurub cu bile (SB) |

Din directorul `Varianta(X-Y-Z)`, folosește fișa acestui subfolder.

```powershell
node generator/generate.js 16
```

Comanda actualizează `Varianta 16.docx` și imaginile. Verifică rigiditatea curelei pe X la capăt și la mijlocul cursei. Copiile cu sufixul „final” nu se actualizează automat. Dacă ai modificat fișa principală, urmează [instrucțiunile pentru CSV](../README.md) înainte de regenerare.
