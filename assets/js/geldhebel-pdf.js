/*
 * Dein Geldhebel – persönliche Ergebnis-PDF
 * Erstellt die PDF komplett im Browser (jsPDF, MIT-Lizenz, lokal unter assets/js/vendor).
 * Es werden keine Daten an einen Server übertragen.
 */
(function () {
  'use strict';

  const SITE = 'https://check.ml-studios.net';
  const JSPDF_SRC = 'assets/js/vendor/jspdf.umd.min.js';

  const C = {
    navy: [13, 27, 42],
    gold: [212, 175, 55],
    goldDark: [184, 148, 31],
    goldSoft: [253, 248, 231],
    text: [30, 41, 59],
    muted: [90, 103, 120],
    border: [225, 231, 239],
    offWhite: [244, 246, 249],
    red: [220, 38, 38],
    yellow: [234, 179, 8],
    green: [22, 163, 74]
  };

  // jsPDF erst beim Klick nachladen (ca. 400 KB)
  function loadJsPdf() {
    if (window.jspdf && window.jspdf.jsPDF) return Promise.resolve(window.jspdf.jsPDF);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = JSPDF_SRC;
      s.onload = () => (window.jspdf && window.jspdf.jsPDF ? resolve(window.jspdf.jsPDF) : reject(new Error('jsPDF fehlt')));
      s.onerror = () => reject(new Error('jsPDF konnte nicht geladen werden'));
      document.head.appendChild(s);
    });
  }

  function eur(n) {
    return Math.round(n).toLocaleString('de-DE') + ' €';
  }

  // Checkliste passend zu den Antworten zusammenstellen
  function buildChecklist(check) {
    const a = (check && check.answers) || {};
    const meta = (check && check.meta) || {};
    const ampel = (check && check.ampel) || [];
    const hasCheck = !!(check && check.answers);
    const retArr = Array.isArray(a.retirement) ? a.retirement : [];
    const cashStatus = ampel[0] ? ampel[0].status : 'yellow';

    const now = [];
    if (meta.isGKV !== false) {
      now.push({ t: 'Krankenkassenwechsel prüfen', d: 'Andere Kassen zahlen oft höhere Boni und verlangen einen niedrigeren Zusatzbeitrag. Ein Vergleich über Kassenkompass.de dauert nur wenige Minuten, der Wechsel ist meist unkompliziert.' });
      now.push({ t: 'Kassen-Bonus einreichen', d: 'Bonusprogramm deiner Krankenkasse prüfen und Nachweise (Zahnvorsorge, Check-ups, Sport, Impfungen) einreichen – oft 100 bis 300 € im Jahr.' });
    } else {
      now.push({ t: 'PKV-Tarif prüfen', d: 'Beitragsrückerstattung nutzen und prüfen, ob ein Tarifwechsel innerhalb deiner Versicherung (§ 204 VVG) Beitrag spart.' });
    }
    if (!hasCheck || (meta.isEmployee && !meta.hasVL)) {
      now.push({ t: 'Vermögenswirksame Leistungen erfragen', d: 'Bei deinem Arbeitgeber bzw. in deinem Tarifvertrag nachfragen: bis zu 40 € im Monat zusätzlich.' });
    }
    if (!hasCheck || cashStatus !== 'green') {
      const target = meta.targetEmergency ? ` (Richtwert für dich: ca. ${eur(meta.targetEmergency)})` : '';
      const months = meta.targetMonths === 6 ? 'sechs' : 'drei';
      now.push({ t: 'Notgroschen auf eigenes Tagesgeldkonto', d: `Ziel: ${months} Monatsausgaben als Puffer${target}, getrennt vom Girokonto.` });
    }
    if (!hasCheck || a.tracking !== 'Sehr genau, ich tracke sie') {
      now.push({ t: 'Einen Monat Ausgaben notieren', d: 'Fixkosten und Abos auflisten, Unnötiges kündigen – das schafft Luft für deine Sparrate.' });
    }

    if (a.loanFixation === 'In weniger als 2 Jahren') {
      now.push({ t: 'Anschlussfinanzierung angehen', d: 'Deine Zinsbindung endet bald: Angebote vergleichen und ein Forward-Darlehen prüfen.' });
    }

    const later = [];
    if (!meta.isRetired && (!hasCheck || a.pensionInfo !== 'Ja, ich kenne meine Renteninformation')) {
      later.push({ t: 'Renteninformation heraussuchen', d: 'Die jährliche Post der Deutschen Rentenversicherung zeigt deine voraussichtliche Rente. Ohne sie ist die Rentenlücke nur geschätzt.' });
    }
    if (!meta.isRetired) {
      const gap = meta.pensionGap > 0 ? ` Deine grobe Lücke laut Check: ca. ${eur(meta.pensionGap)} im Monat vor Inflation.` : '';
      later.push({ t: 'Rentenlücke berechnen', d: `Mit dem Rentenlücken-Rechner auf ${SITE.replace('https://', '')} – inklusive 2 % Inflation pro Jahr.${gap}` });
    }
    let avd = 'Ab 2027 gibt es 50 % Zulage auf die ersten 30 € im Monat und 25 % bis 150 € im Monat (max. 540 € im Jahr).';
    if (a.children && a.children !== 'Keine') avd += ' Dazu bis zu 300 € Kinderzulage pro Kind und Jahr.';
    if (a.age === 'Unter 30') avd += ' Unter 25 gibt es einmalig 200 € Starterbonus.';
    if (meta.household || a.living === 'Mit Partner (nicht verheiratet)' || a.living === 'Verheiratet / eingetragene Partnerschaft') avd += ' Auch dein Partner kann eigene Zulagen bekommen.';
    const subsidy = Array.isArray(a.subsidyType) ? a.subsidyType : null;
    if (!meta.isRetired && !(subsidy && subsidy.includes('Altersvorsorgedepot'))) later.push({ t: 'Altersvorsorgedepot einplanen', d: avd });
    if (subsidy ? subsidy.includes('Riester-Rente') : retArr.includes('Riester, Rürup oder Altersvorsorgedepot')) {
      later.push({ t: 'Bestehenden Riester-Vertrag prüfen', d: 'Kosten und Rendite ansehen und prüfen lassen, ob eine Übertragung ins Altersvorsorgedepot sinnvoll ist.' });
    }
    if (meta.hasPrivate) {
      later.push({ t: 'Bestehende Verträge auf Kosten prüfen', d: 'Effektivkosten, Garantien und Fondsauswahl deiner Vorsorgeverträge vergleichen.' });
    }
    if (a.childrenSaving === 'Noch nicht' || a.childrenSaving === 'Ja, auf Sparbuch oder Tagesgeld') {
      later.push({ t: 'Für die Kinder sparen', d: 'Einen breit gestreuten ETF-Sparplan für die Kinder prüfen – schon 25 € im Monat machen über 18 Jahre einen spürbaren Unterschied.' });
    }
    if (a.homeWish === 'Ja, in den nächsten 5 Jahren') {
      later.push({ t: 'Eigenkapital fürs Eigenheim aufbauen', d: 'Sparziel und Zeitplan festlegen, Wohnungsbauprämie und Arbeitnehmer-Sparzulage prüfen.' });
    }
    if (a.housing === 'Eigentum mit laufendem Kredit' && a.loanFixation !== 'In weniger als 2 Jahren') {
      later.push({ t: 'Immobilienkredit checken', d: 'Ende der Zinsbindung, Anschlussfinanzierung und Absicherung des Kredits im Blick behalten.' });
    }
    if (a.living === 'Verheiratet / eingetragene Partnerschaft' && typeof a.partnerIncome === 'number') {
      later.push({ t: 'Steuerklassen prüfen', d: 'Die Kombination der Steuerklassen beeinflusst euer monatliches Netto – und bei Kinderwunsch auch das Elterngeld.' });
    }
    if (a.living === 'Mit Partner (nicht verheiratet)') {
      later.push({ t: 'Gegenseitig absichern', d: 'Vorsorgevollmacht und Regelungen für Hinterbliebene prüfen – ohne Trauschein greift vieles nicht automatisch.' });
    }
    if (a.workHours && a.workHours.startsWith('Teilzeit')) {
      later.push({ t: 'Teilzeit-Rentenlücke ausgleichen', d: 'Weniger Arbeitszeit heißt weniger gesetzliche Rente – staatliche Zulagen wirken hier besonders stark.' });
    }

    return { now, later };
  }

  function generate(jsPDF, check, name) {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const W = 210, H = 297, M = 18, CW = W - 2 * M;
    const hasCheck = !!(check && check.ampel);
    const dateStr = new Date().toLocaleDateString('de-DE');
    let y = 0;

    const setColor = (c) => doc.setTextColor(c[0], c[1], c[2]);
    const fill = (c) => doc.setFillColor(c[0], c[1], c[2]);
    const stroke = (c) => doc.setDrawColor(c[0], c[1], c[2]);

    function header(subtitle) {
      fill(C.navy); doc.rect(0, 0, W, 30, 'F');
      fill(C.gold); doc.rect(0, 30, W, 1.2, 'F');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(17); setColor(C.gold);
      doc.text('Dein Geldhebel', M, 14);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(203, 213, 225);
      doc.text('Mehr Netto & Rente', M, 20.5);
      doc.setFontSize(9); doc.text(subtitle, W - M, 14, { align: 'right' });
      doc.text(`Erstellt am ${dateStr}`, W - M, 20.5, { align: 'right' });
      y = 44;
    }

    function footer(page, total) {
      stroke(C.border); doc.setLineWidth(0.3); doc.line(M, H - 16, W - M, H - 16);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); setColor(C.muted);
      doc.text('Allgemeine Information, keine Anlage-, Steuer- oder Rechtsberatung. Erstellt lokal in deinem Browser.', M, H - 11);
      doc.text(`Dein Geldhebel · ML Studios · ${SITE.replace('https://', '')}`, M, H - 7);
      doc.text(`Seite ${page} von ${total}`, W - M, H - 7, { align: 'right' });
    }

    function paragraph(text, size, color, opts) {
      opts = opts || {};
      doc.setFont('helvetica', opts.bold ? 'bold' : 'normal'); doc.setFontSize(size); setColor(color);
      const lines = doc.splitTextToSize(text, opts.width || CW);
      const lh = size * 0.42;
      doc.text(lines, opts.x || M, y);
      y += lines.length * lh + (opts.after == null ? 2 : opts.after);
      return lines.length * lh;
    }

    function checkbox(x, top) {
      stroke(C.navy); doc.setLineWidth(0.4); fill([255, 255, 255]);
      doc.roundedRect(x, top, 4.2, 4.2, 0.8, 0.8, 'FD');
    }

    function checklistSection(title, items) {
      doc.setFont('helvetica', 'bold'); doc.setFontSize(12); setColor(C.navy);
      doc.text(title, M, y); y += 2.5;
      fill(C.gold); doc.rect(M, y, 18, 0.9, 'F'); y += 6;
      items.forEach((it) => {
        doc.setFontSize(8.8);
        const dl = doc.splitTextToSize(it.d, CW - 9);
        const need = 5 + dl.length * 3.8 + 3;
        if (y + need > H - 22) { doc.addPage(); header('Deine Checkliste'); }
        checkbox(M, y - 3.6);
        doc.setFont('helvetica', 'bold'); doc.setFontSize(10); setColor(C.text);
        doc.text(it.t, M + 8, y);
        y += 4.6;
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8.8); setColor(C.muted);
        doc.text(dl, M + 8, y);
        y += dl.length * 3.8 + 3.4;
      });
      y += 3;
    }

    // ---------- Seite 1: Persönliches Ergebnis ----------
    if (hasCheck) {
      header('Dein Finanzcheck-Ergebnis');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(20); setColor(C.navy);
      doc.text(name ? `${name}, dein Geldhebel-Ergebnis` : 'Dein Geldhebel-Ergebnis', M, y);
      y += 7;
      paragraph('Auswertung deines 16-Fragen-Finanzchecks in drei Bereichen. Die Ampel zeigt, wo du gut aufgestellt bist und wo sich ein genauer Blick lohnt.', 10, C.muted, { after: 5 });

      // Potenzial-Box
      const pot = (check.summary && check.summary.maxPot) || '';
      fill(C.goldSoft); stroke(C.gold); doc.setLineWidth(0.5);
      doc.roundedRect(M, y, CW, 20, 3, 3, 'FD');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); setColor(C.goldDark);
      doc.text('GESCHÄTZTER UNGENUTZTER GELDHEBEL', M + 6, y + 7.5);
      doc.setFontSize(16); setColor(C.navy);
      doc.text(pot, M + 6, y + 15);
      y += 28;

      // Zahlen auf einen Blick
      if (Array.isArray(check.kpis) && check.kpis.length) {
        const gap = 4, bw = (CW - 2 * gap) / 3, bh = 16;
        check.kpis.slice(0, 6).forEach((k, i) => {
          const col = i % 3, row = Math.floor(i / 3);
          const x = M + col * (bw + gap), top = y + row * (bh + gap);
          fill([255, 255, 255]); stroke(C.border); doc.setLineWidth(0.3);
          doc.roundedRect(x, top, bw, bh, 2.5, 2.5, 'FD');
          doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); setColor(C.muted);
          doc.text(String(k.label).toUpperCase(), x + 4, top + 5.2);
          doc.setFont('helvetica', 'bold'); doc.setFontSize(12); setColor(C.navy);
          doc.text(String(k.value), x + 4, top + 11.2);
          doc.setFont('helvetica', 'normal'); doc.setFontSize(6.8); setColor(C.muted);
          doc.text(doc.splitTextToSize(String(k.sub), bw - 8)[0], x + 4, top + 14.6);
        });
        y += Math.ceil(Math.min(check.kpis.length, 6) / 3) * (bh + gap) + 3;
      }

      // Ampel-Karten
      const statusColor = { red: C.red, yellow: C.yellow, green: C.green };
      check.ampel.forEach((amp, i) => {
        doc.setFontSize(9.5);
        const tl = doc.splitTextToSize(amp.text, CW - 24);
        const h = 19 + tl.length * 4.1;
        if (y + h > H - 22) { doc.addPage(); header('Dein Finanzcheck-Ergebnis'); }
        fill(C.offWhite); stroke(C.border); doc.setLineWidth(0.3);
        doc.roundedRect(M, y, CW, h, 3, 3, 'FD');
        const sc = statusColor[amp.status] || C.yellow;
        fill(sc); doc.circle(M + 9, y + 9, 3.6, 'F');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(11.5); setColor(C.navy);
        doc.text(`${i + 1}. ${amp.title}`, M + 17, y + 8);
        doc.setFontSize(8.5); setColor(sc);
        doc.text(String(amp.label).toUpperCase(), M + 17, y + 13);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); setColor(C.text);
        doc.text(tl, M + 17, y + 18.5);
        y += h + 5;
      });

      // Erkenntnisse
      if (Array.isArray(check.insights) && check.insights.length) {
        y += 2;
        doc.setFont('helvetica', 'bold'); doc.setFontSize(12); setColor(C.navy);
        doc.text('Deine wichtigsten Erkenntnisse', M, y); y += 2.5;
        fill(C.gold); doc.rect(M, y, 18, 0.9, 'F'); y += 6;
        check.insights.forEach((ins) => {
          doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5);
          const l = doc.splitTextToSize(ins, CW - 6);
          if (y + l.length * 4.1 > H - 22) { doc.addPage(); header('Dein Finanzcheck-Ergebnis'); }
          fill(C.gold); doc.circle(M + 1.3, y - 1.2, 1, 'F');
          setColor(C.text); doc.text(l, M + 5, y);
          y += l.length * 4.1 + 2;
        });
      }
      doc.addPage();
    }

    // ---------- Seite 2: Checkliste ----------
    header('Deine Checkliste');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(20); setColor(C.navy);
    doc.text(hasCheck ? 'Deine persönliche Geldhebel-Checkliste' : 'Deine Geldhebel-Checkliste', M, y);
    y += 7;
    paragraph(hasCheck
      ? 'Passend zu deinen Antworten: Hak die Punkte nacheinander ab. Die Sofort-Hebel bringen schnell Geld, die Vorsorge-Punkte wirken langfristig.'
      : 'Hak die Punkte nacheinander ab. Für deine persönliche Ampel-Auswertung mach den kostenlosen 16-Fragen-Check auf ' + SITE.replace('https://', '') + '.',
      10, C.muted, { after: 6 });

    const list = buildChecklist(check);
    checklistSection('Sofort-Hebel – diese Woche', list.now);
    checklistSection('Vorsorge – in den nächsten 4 Wochen', list.later);

    // CTA-Box
    if (y + 30 > H - 22) { doc.addPage(); header('Deine Checkliste'); }
    fill(C.navy); doc.roundedRect(M, y, CW, 27, 3, 3, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(12); setColor(C.gold);
    doc.text('Kostenloser 30-Minuten-Check', M + 7, y + 9);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9.2); doc.setTextColor(255, 255, 255);
    doc.text(doc.splitTextToSize('Wir rechnen deine Zahlen gemeinsam durch: Kassen-Bonus, Zulagen und deine Rentenlücke – unverbindlich und ohne Verkaufsdruck.', CW - 14), M + 7, y + 15);
    doc.setFont('helvetica', 'bold'); setColor(C.gold);
    doc.textWithLink(`Jetzt anfragen: ${SITE.replace('https://', '')}/danke.html#termin`, M + 7, y + 23.5, { url: `${SITE}/danke.html#termin` });

    const total = doc.getNumberOfPages();
    for (let p = 1; p <= total; p++) { doc.setPage(p); footer(p, total); }

    doc.setProperties({ title: 'Dein Geldhebel – persönliches Ergebnis', author: 'Dein Geldhebel · ML Studios' });
    return doc;
  }

  function readCheck() {
    try {
      const raw = sessionStorage.getItem('geldhebel_check');
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function cleanName(n) {
    return String(n || '').replace(/[^\p{L}\p{M}\s'.-]/gu, '').trim().slice(0, 40);
  }

  window.GeldhebelPDF = {
    buildChecklist,
    download: async function (opts) {
      opts = opts || {};
      const jsPDF = await loadJsPdf();
      const doc = generate(jsPDF, opts.check !== undefined ? opts.check : readCheck(), cleanName(opts.name));
      doc.save(opts.fileName || 'Dein-Geldhebel-Ergebnis.pdf');
      return doc;
    }
  };
})();
