# AETRI UTM · Generatoare pentru roboți industriali

Proiectul conține două generatoare de note explicative în Word. Fiecare are propriul șablon, propriile date de intrare și un director de rezultate.

| Robot | Ghid | Fișa de intrare |
|---|---|---|
| Portal, axe X–Y–Z | [Generator XYZ](Varianta%28X-Y-Z%29/README.md) | [CSV pentru XYZ](Varianta%28X-Y-Z%29/Lucrare/varianta.csv) |
| Cilindric, axe R–Z–θ | [Generator RZO](Varianta%28R-Z-O%29/README.md) | [CSV pentru RZO](Varianta%28R-Z-O%29/Lucrare/varianta.csv) |

## Pornire rapidă pentru XYZ

Din rădăcina proiectului, în PowerShell, cu Node.js și Python instalate, rulează comenzile de mai jos. Ultima comandă actualizează rezultatele variantei indicate în CSV.

```powershell
Set-Location 'Varianta(X-Y-Z)'
npm ci --prefix generator
python -m pip install numpy matplotlib Pillow lxml
node generator/generate.js --data Lucrare/varianta.csv
```

Pentru actualizarea automată a cuprinsului pe Windows se folosește Microsoft Word. [Ghidul XYZ](Varianta%28X-Y-Z%29/README.md) explică selecția transmisiilor, generarea fără Word și verificările disponibile. Pentru proiectul cilindric urmează [instrucțiunile RZO](Varianta%28R-Z-O%29/README.md).
