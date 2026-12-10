# Mitmachen bei der Chemie-Lernplattform

Schön, dass du helfen willst! Jeder Beitrag zählt – eine neue Aufgabe, eine geprüfte Lösung, ein gefundener Fehler.

## Was du beitragen kannst

| Beitrag | Vorkenntnisse |
|---|---|
| Neue Übungsaufgabe schreiben | Chemie, kein Code |
| Lösung nachrechnen und prüfen | Chemie, kein Code |
| Fehler melden (Issue) | keine |
| Neues Modul anlegen | etwas JSON |
| Design oder Funktionen verbessern | HTML / CSS / JavaScript |

## So läuft ein Beitrag ab

1. Such dir ein [offenes Issue](../../issues) aus (Einstieg: Label `good first issue`) und schreib kurz „Ich übernehme das“ darunter.
2. Klick oben rechts auf **Fork**, um deine eigene Kopie anzulegen.
3. Bearbeite die Datei direkt im Browser (Stift-Symbol) – z. B. eine Datei in `aufgaben/`.
4. Speichere mit **Commit changes** und klick dann auf **Contribute → Open pull request**.
5. Wir schauen drüber, geben ggf. Rückmeldung und übernehmen deinen Beitrag.

Die ausführliche Klick-für-Klick-Anleitung steht in [docs/erster-beitrag.md](docs/erster-beitrag.md).

## Regeln für Aufgaben

- **Eigene Aufgaben schreiben.** Keine Aufgaben aus Büchern, Altklausuren oder Skripten abschreiben – die sind urheberrechtlich geschützt.
- **Jede Rechnung muss stimmen.** Rechne dein Ergebnis zweimal nach und gib Einheiten an.
- **Lösungsweg in kleinen Schritten.** Jeder Schritt sollte eine Sache erklären.
- **Toleranz sinnvoll wählen.** Meist reichen 2–3 % relative Abweichung (`"toleranz_rel": 0.03`).
- Nutze die [Vorlage](aufgaben/VORLAGE.json).
- **Freie Quellen:** Was du aus Wikipedia, OpenStax & Co. übernehmen darf, steht in [docs/freie-quellen.md](docs/freie-quellen.md).

## Aufbau einer Aufgabe

```json
{
  "id": "fp-07",
  "titel": "Kurzer Titel",
  "text": "Aufgabenstellung mit allen Messwerten und Unsicherheiten.",
  "frage": "Was genau soll berechnet werden?",
  "antwort": 0.036,
  "einheit": "g",
  "toleranz_rel": 0.03,
  "schritte": [
    "Schritt 1 ...",
    "Schritt 2 ..."
  ]
}
```

### Auswahlaufgaben (Multiple Choice)

```json
{
  "id": "aa-08",
  "typ": "auswahl",
  "titel": "Kurzer Titel",
  "text": "Hintergrund zur Frage.",
  "frage": "Welche Aussage stimmt?",
  "optionen": ["Antwort A", "Antwort B", "Antwort C"],
  "antwort_index": 1,
  "schritte": ["Erklärung, warum B richtig ist."]
}
```

`antwort_index` zählt ab 0 – die erste Option hat also Index 0.

## Umgang miteinander

Wir sind Studierende, die sich gegenseitig helfen. Freundlich bleiben, konstruktiv kritisieren, niemand muss alles wissen.
