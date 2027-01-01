/*
 * Ingo der Finanzflamingo – Formular-Versand an Brevo
 * Benötigt assets/js/form-config.js
 */
(function () {
  'use strict';

  const cfg = window.GELDHEBEL_FORMS || { fields: {} };

  // Sendet Felder an ein Brevo-Formular. Gibt true zurück, wenn gesendet.
  async function sendToBrevo(url, data) {
    if (!url) {
      console.warn('[Finanzflamingo] Keine Brevo-Formularadresse in assets/js/form-config.js eingetragen – Daten wurden nicht übertragen.');
      return false;
    }
    if (navigator.onLine === false) throw new Error('offline');
    const fd = new FormData();
    Object.keys(data).forEach((k) => {
      if (k && data[k] != null && data[k] !== '') fd.append(k, data[k]);
    });
    fd.append('email_address_check', ''); // Honeypot von Brevo, muss leer bleiben
    fd.append('locale', 'de');
    try {
      const res = await fetch(url, { method: 'POST', body: fd });
      let json = null;
      try { json = await res.json(); } catch (e) { /* keine JSON-Antwort */ }
      if (json && json.success === false) {
        const msg = (json.errors && (json.errors.message || JSON.stringify(json.errors))) || json.message || 'Brevo-Fehler';
        throw new Error(msg);
      }
      if (!res.ok && !json) throw new Error('HTTP ' + res.status);
      return true;
    } catch (err) {
      // Ein TypeError entsteht, wenn der Browser die Antwort nicht lesen darf (CORS).
      // Die Anfrage selbst wurde dann trotzdem zugestellt.
      if (err instanceof TypeError) return true;
      throw err;
    }
  }

  // Kurze, lesbare Zusammenfassung des Finanzchecks für Brevo
  function summarizeCheck(check) {
    if (!check || !check.answers) return '';
    const a = check.answers;
    const parts = [];
    if (Array.isArray(check.ampel)) {
      parts.push('Ampel: ' + check.ampel.map((x) => `${x.title} = ${x.label}`).join(' | '));
    }
    if (check.summary && check.summary.maxPot) parts.push('Potenzial: ' + check.summary.maxPot);
    const labels = {
      age: 'Alter', living: 'Lebenssituation', children: 'Kinder', job: 'Beruf', workHours: 'Arbeitszeit',
      netIncome: 'Netto/Monat', expenses: 'Ausgaben/Monat', savingsRate: 'Sparrate', tracking: 'Ausgaben-Überblick',
      housing: 'Wohnen', emergencyFund: 'Notgroschen', assets: 'Vermögen', retirement: 'Vermögen & Vorsorge', pensionInfo: 'Renteninfo',
      moneyMode: 'Finanzen als Paar', partnerIncome: 'Netto Partner/Monat', childrenSaving: 'Sparen für Kinder',
      employerBenefits: 'Arbeitgeber-Extras', healthInsurance: 'Krankenversicherung', loanFixation: 'Ende Zinsbindung',
      homeWish: 'Wunsch Eigenheim', subsidyType: 'Geförderte Vorsorge', pensionAmount: 'Rente laut Info (brutto)', contractCheck: 'Verträge zuletzt geprüft'
    };
    Object.keys(labels).forEach((k) => {
      if (a[k] == null || a[k] === '') return;
      const v = Array.isArray(a[k]) ? a[k].join(', ') : a[k];
      parts.push(`${labels[k]}: ${v}`);
    });
    return parts.join('\n').slice(0, 1800);
  }

  function saveLead(name, email) {
    try { sessionStorage.setItem('geldhebel_lead', JSON.stringify({ name, email })); } catch (e) {}
  }
  function readLead() {
    try { return JSON.parse(sessionStorage.getItem('geldhebel_lead') || 'null'); } catch (e) { return null; }
  }

  window.GeldhebelForms = { cfg, sendToBrevo, summarizeCheck, saveLead, readLead };
})();
