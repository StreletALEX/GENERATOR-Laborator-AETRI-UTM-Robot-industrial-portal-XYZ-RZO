# Datele generatorului XYZ

| Fișier | Rol |
|---|---|
| [catalog.json](catalog.json) | Datele de catalog și constantele folosite la selecția componentelor. |
| [variants.json](variants.json) | Registrul local actualizat la generarea dintr-o fișă. |
| [legacy_inputs.json](legacy_inputs.json) | Date istorice consultate de `getInputs` când numărul lipsește din registru. |
| [units.json](units.json) | Structura extrasă din șablon pentru asocierea paragrafelor, formulelor și tabelelor. |
| `units_N.json` | Rezultatul intermediar al extragerii din documentul variantei N. Varianta 13 folosește numele istoric `units_out.json`. |
| [sample_variant14.json](sample_variant14.json) | Exemplu istoric de intrare JSON. Verifică valorile după fișa individuală. |

Pentru o lucrare nouă, editează [CSV-ul principal](../../Lucrare/varianta.csv) și folosește [comanda cu --data](../../README.md). Fișele istorice pot avea alte date pentru același număr. Nu edita fișierele de extragere pentru a schimba rezultatele.
