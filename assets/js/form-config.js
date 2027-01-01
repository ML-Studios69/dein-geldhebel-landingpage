/*
 * Formular-Anbindung an Brevo (EU)
 * ---------------------------------
 * Hier die beiden Formular-Adressen aus Brevo eintragen
 * (Brevo → Kontakte → Formulare → Formular → „Teilen“ → HTML-Code → Wert von action="…").
 * Solange eine Adresse leer ist, wird das jeweilige Formular NICHT übertragen.
 *
 * Die Feldnamen müssen den Attributnamen in Brevo entsprechen
 * (Brevo → Kontakte → Einstellungen → Kontaktattribute).
 */
window.GELDHEBEL_FORMS = {
  // Formular „Checkliste“ (mit Double-Opt-in), Startseite
  pdfFormUrl: '',

  // Formular „30-Minuten-Check“, Danke-Seite
  terminFormUrl: '',

  // Google Kalender – Terminplan (Buchungsseite) für den 30-Minuten-Check.
  // Google Kalender → Terminplan öffnen → „Teilen“ → „Website-Einbettung“ → „Inline-Terminplan“
  // → aus dem iframe-Code den Wert von src="…" hier eintragen.
  // Leer = Kalender wird auf der Danke-Seite nicht angezeigt.
  googleCalendarUrl: '',

  // Eigene Buchungsseite je Berater (Team-Seite + Beraterauswahl auf der Danke-Seite).
  // Jeder Berater legt in SEINEM Google Kalender einen Terminplan an und schickt
  // den src="…"-Wert aus „Teilen“ → „Website-Einbettung“ → „Inline-Terminplan“.
  // Leer = für diesen Berater gibt es (noch) keine Direktbuchung, nur Rückruf/E-Mail.
  // Teamleitung (Alexander Klug) bewusst nicht buchbar – nur für Sonderfälle.
  berater: [
    { id: 'lukas-maus', name: 'Lukas Maus', googleCalendarUrl: '' },
    { id: 'lukas-weike', name: 'Lukas Weike', googleCalendarUrl: '' },
    // Test-Dummy zum Testen eingehender Anfragen – vor dem Livegang entfernen
    { id: 'max-lingner', name: 'Max Lingner', test: true, email: 'max.lingner@koenigswege.com', googleCalendarUrl: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ2PBfrW6WrA_ej5y9eTkLKno3heuTcHBtmg5XScghQAesvBfw1L44Hshfp0wPMKoOdrdWYQHWtL?gv=true' }
  ],

  fields: {
    email: 'EMAIL',
    firstName: 'VORNAME',      // in englischen Brevo-Konten: FIRSTNAME
    lastName: 'NACHNAME',      // in englischen Brevo-Konten: LASTNAME
    phone: 'TELEFON',
    time: 'WUNSCHZEIT',
    note: 'NACHRICHT',
    check: 'CHECK_ERGEBNIS'
  }
};
