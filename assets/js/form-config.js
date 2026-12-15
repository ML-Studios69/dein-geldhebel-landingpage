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
