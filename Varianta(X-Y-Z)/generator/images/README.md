# Grafice și scheme XYZ

Din directorul XYZ, regenerează imaginile pentru una sau mai multe variante.

```powershell
node generator/regen_images.js 12 17
node generator/check_plots.js
```

`regen_images.js` caută fișa variantei, apoi apelează `compute.js`. Funcția `plotData` pregătește intervalele ciclului, treptele de cuplu și reperele motoarelor. `gen_images.py` desenează `ciclograma.png` și `diagrame_sarcina.png` din aceste date.

Pentru CP–CD–SB și CD–SB–SB, `belt_schemes.py` generează și `reglare.png`, `secventa.png` și `siguranta.png`. Schema de reglare identifică axa cu curea și sursa reacției de poziție. Scripturile cu numere de variante în nume sunt exemple istorice.

Rularea exclusivă a comenzii de imagini lasă documentul Word existent neschimbat. Pentru încorporarea imaginilor rulează din nou [generarea completă](../../README.md). Verifică dacă fonturile Arial și Arial Bold sunt disponibile pentru scheme.
