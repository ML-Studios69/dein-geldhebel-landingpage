# Dein Geldhebel | Mehr Netto & Rente

Mobile-First-Landingpage (reines HTML5, CSS3 und Vanilla JS, ohne Frameworks und ohne externe Fonts oder Tracker).

## Seiten

| Datei | Zweck |
|---|---|
| `index.html` | Kurze Landingpage: Einstieg, Kacheln zu allen Funktionen, Kassenkompass-Hinweis |
| `finanzcheck.html` | 16-Fragen-Finanzcheck mit Ampel-Auswertung und Checklisten-Anmeldung (`#pdf-sichern`) |
| `rechner.html` | Geldhebel-Rechner: Rentenlücke, Sparplan, Förder-Rechner (`#foerder` öffnet den Förder-Rechner) |
| `altersvorsorgedepot.html` | Infos zum Altersvorsorgedepot |
| `info.html` | So läuft’s, Fair &amp; Transparent (`#transparenz`), FAQ (`#faq`) |
| `danke.html` | Danke-Seite mit PDF-Download, Kassenkompass-Hinweis, Ampel-Ergebnis und 30-Minuten-Check (`#termin`) |
| `nutzungshinweise.html` | Nutzungshinweise, Grenzen der Auswertung, Tippgeber-Transparenz |
| `impressum.html` | Impressum nach § 5 DDG |
| `datenschutz.html` | Datenschutzerklärung (DSGVO) |

Gemeinsame Dateien der Hauptseiten: `assets/css/app.css` (Design) und `assets/js/site.js` (Header, Menü, Einblend-Effekte). Die Rechtstexte nutzen `assets/css/style.css` und `assets/js/main.js`.

## Geldhebel-Check (Ampel)

Der Check läuft komplett im Browser (`assets/js/main.js`, Funktion `evaluate`). Es werden keine Antworten übertragen.
Die Ampel-Auswertung landet nur im `sessionStorage`. Der Inhalt wird auf `danke.html` angezeigt und **nur** dann im Feld `ampel_ergebnis` mitgeschickt, wenn die freiwillige Checkbox angehakt ist.

Punktelogik (0 = gut, höher = mehr Potenzial):
- **Krankenkassen-Hebel:** Frage 2 + Frage 3 → 0–1 🟢, 2 🟡, 3–4 🔴
- **Arbeitgeber- & staatliche Zulagen:** Frage 4 + Frage 5 (bei Selbstständigen Frage 5 × 2) → 0–1 🟢, 2 🟡, 3–4 🔴
- **Zinseszins-Potenzial:** Frage 5 × 2, +1 wenn noch nie Kassen-Bonus beantragt → 0–1 🟢, 2 🟡, ab 3 🔴

## To-dos vor dem Livegang

1. **Form-Action eintragen**
   - `index.html` → `<form action="" … data-form="optin">`
     - Formspree: `action="https://formspree.io/f/DEINE_ID"` mit `data-submit-mode="ajax"`
     - Brevo: Action-URL des Brevo-Formulars eintragen, `data-submit-mode="native"` setzen und in Brevo die Weiterleitung auf `danke.html` einstellen. Die Feldnamen `FIRSTNAME` und `EMAIL` sind bereits Brevo-kompatibel.
   - `danke.html` → `<form action="" … data-form="check">` (z. B. ein zweites Formspree-Formular)
   - Solange `action` leer ist, läuft der **Testmodus**: Das Opt-in leitet auf `danke.html` weiter, der 30-Minuten-Check zeigt die Bestätigungsmeldung an. Dabei werden keine Daten gesendet.
2. **PDF hochladen**: `checkliste-dein-geldhebel.pdf` ins Hauptverzeichnis legen. Bis dahin blendet die Danke-Seite automatisch einen Hinweis ein.
3. **Platzhalter ersetzen**: alle gelb markierten `[…]`-Platzhalter in `impressum.html` und `datenschutz.html` (Name, Adresse, E-Mail-Dienstleister, Kooperationspartner, Aufsichtsbehörde, Stand).
4. **GitHub Pages aktivieren**: Settings → Pages → Branch `main` / root.
5. **Kassenkompass-Link prüfen**: Der Hinweis auf `danke.html` verlinkt auf `https://www.kassenkompass.de`. Prüft bitte, ob das die gewünschte Adresse ist.
