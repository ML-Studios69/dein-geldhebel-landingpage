# Dein Geldhebel | Mehr Netto & Rente

Mobile-First-Landingpage (reines HTML5, CSS3 und Vanilla JS, ohne Frameworks und ohne externe Fonts oder Tracker).

## Seiten

| Datei | Zweck |
|---|---|
| `index.html` | Opt-in-Seite (Checkliste anfordern) |
| `danke.html` | Danke-Seite mit PDF-Download und optionalem 15-Minuten-Check |
| `impressum.html` | Impressum nach § 5 DDG |
| `datenschutz.html` | Datenschutzerklärung (DSGVO) |

Gemeinsame Dateien: `assets/css/style.css`, `assets/js/main.js` und `assets/img/favicon.svg`.

## To-dos vor dem Livegang

1. **Form-Action eintragen**
   - `index.html` → `<form action="" … data-form="optin">`
     - Formspree: `action="https://formspree.io/f/DEINE_ID"` mit `data-submit-mode="ajax"`
     - Brevo: Action-URL des Brevo-Formulars eintragen, `data-submit-mode="native"` setzen und in Brevo die Weiterleitung auf `danke.html` einstellen. Die Feldnamen `FIRSTNAME` und `EMAIL` sind bereits Brevo-kompatibel.
   - `danke.html` → `<form action="" … data-form="check">` (z. B. ein zweites Formspree-Formular)
   - Solange `action` leer ist, läuft der **Testmodus**: Das Opt-in leitet auf `danke.html` weiter, der 15-Minuten-Check zeigt die Bestätigungsmeldung an. Dabei werden keine Daten gesendet.
2. **PDF hochladen**: `checkliste-dein-geldhebel.pdf` ins Hauptverzeichnis legen. Bis dahin blendet die Danke-Seite automatisch einen Hinweis ein.
3. **Platzhalter ersetzen**: alle gelb markierten `[…]`-Platzhalter in `impressum.html` und `datenschutz.html` (Name, Adresse, E-Mail-Dienstleister, Kooperationspartner, Aufsichtsbehörde, Stand).
4. **GitHub Pages aktivieren**: Settings → Pages → Branch `main` / root.
