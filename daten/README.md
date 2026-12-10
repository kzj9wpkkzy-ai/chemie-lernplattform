# Referenz-Messdaten

Hier liegen echte Messreihen aus Praktikumsversuchen, maschinenlesbar als JSON und CSV. Du kannst deine eigenen Werte damit vergleichen:

- **auf der Plattform:** Werkzeug [Messwerte vergleichen](https://kzj9wpkkzy-ai.github.io/chemie-lernplattform/#/werkzeug/vergleich)
- **mit deiner eigenen KI:** Gib ihr den Link zur JSON-Datei und deine Werte, z. B.
  > „Vergleiche meine Messwerte 15,10; 15,05; 14,95 mit der Messreihe ‚murexid‘ aus https://kzj9wpkkzy-ai.github.io/chemie-lernplattform/daten/komplexometrie-calcium.json (Mittelwert, Vertrauensbereich, Welch-t-Test).“

| Datensatz | Messreihen | Dateien |
|---|---|---|
| Komplexometrische Calciumbestimmung mit EDTA | erio-t (12 Werte), murexid (11 Werte) | [JSON](komplexometrie-calcium.json) · [CSV](komplexometrie-calcium.csv) |

## Aufbau eines Datensatzes

```json
{
  "id": "…",
  "titel": "…",
  "herkunft": "…",
  "bedingungen": { "probevolumen_mL": 10, "c_EDTA_mol_L": 0.02 },
  "messreihen": [
    { "id": "…", "methode": "…", "groesse": "V(EDTA)", "einheit": "mL",
      "werte": [15.05, 14.85],
      "ergebnis": { "n": 11, "mittelwert": 14.9773, "standardabweichung": 0.0647 } }
  ],
  "hinweise": "…"
}
```

## Eigene Messreihe beisteuern

Lege eine neue Datei nach diesem Muster an, trage sie in `index.json` ein und öffne einen Pull Request. Bitte nur **eigene** Messwerte – und frag vorher deine Laborpartner, ob sie einverstanden sind.

## Fair nutzen

Die Daten sind zum Abgleichen und zur Fehlersuche gedacht. Sie ersetzen keine eigene Messung und dürfen nicht als eigene Werte in Protokollen ausgegeben werden.
