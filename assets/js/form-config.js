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

  // Formular „15-Minuten-Check“, Danke-Seite
  terminFormUrl: '',

  // Google Kalender – Terminplan (Buchungsseite) für den 15-Minuten-Check.
  // Google Kalender → Terminplan öffnen → „Teilen“ → „Website-Einbettung“ → „Inline-Terminplan“
  // → aus dem iframe-Code den Wert von src="…" hier eintragen.
  // Leer = Kalender wird auf der Danke-Seite nicht angezeigt.
  googleCalendarUrl: '',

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
