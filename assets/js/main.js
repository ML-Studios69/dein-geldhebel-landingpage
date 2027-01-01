/* ==========================================================================
   Ingo der Finanzflamingo – Vanilla JS (keine Frameworks, keine externen Abhängigkeiten)

   1) Sticky Header
   2) Interaktiver 5-Schritte-Geldhebel-Check mit Ampel-Auswertung
      → läuft komplett im Browser, es werden KEINE Antworten an einen Server gesendet.
        Das Ergebnis liegt nur im sessionStorage (wird beim Schließen des Tabs gelöscht).
   3) Formulare (Opt-in + 30-Minuten-Check)
      - Ohne action-Attribut (oder action="#") → TESTMODUS (keine Datenübertragung)
      - Mit action:
          data-submit-mode="ajax"   → fetch() im Hintergrund (ideal für Formspree)
          data-submit-mode="native" → klassisches Absenden (ideal für Brevo)
   ========================================================================== */
(function () {
  'use strict';

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var STORE_KEY = 'dg_ampel';

  function store(key, val) { try { sessionStorage.setItem(key, val); } catch (e) { /* egal */ } }
  function load(key) { try { return sessionStorage.getItem(key); } catch (e) { return null; } }

  /* ---------- Footer-Jahr ---------------------------------------------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- 1) Sticky Header ----------------------------------------- */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* "Check starten" fokussiert nach dem Scrollen die erste offene Frage */
  document.querySelectorAll('a[href="#check"]').forEach(function (a) {
    a.addEventListener('click', function () {
      setTimeout(function () {
        var target = document.querySelector('.quiz__step.is-active input') ||
                     document.querySelector('.result:not([hidden]) .btn');
        if (target) target.focus({ preventScroll: true });
      }, 450);
    });
  });

  /* ---------- 2) Geldhebel-Check --------------------------------------- */

  var LEVELS = {
    green:  { emoji: '🟢', label: 'Gut aufgestellt' },
    yellow: { emoji: '🟡', label: 'Genauer hinschauen' },
    red:    { emoji: '🔴', label: 'Hohes Spar- & Förderpotenzial' }
  };

  var SCORE = {
    q2: { voll: 0, teilweise: 1, nie: 2 },
    q3: { jahr: 0, alt: 1, nie: 2 },
    q4: { ja: 0, weissnicht: 1, nein: 2 },
    q5: { optimiert: 0, unsicher: 1, nichts: 2 }
  };

  function level(score, yellowFrom, redFrom) {
    if (score >= redFrom) return 'red';
    if (score >= yellowFrom) return 'yellow';
    return 'green';
  }

  function evaluate(a) {
    var job = a.q1;
    var s2 = SCORE.q2[a.q2], s3 = SCORE.q3[a.q3], s4 = SCORE.q4[a.q4], s5 = SCORE.q5[a.q5];

    /* Bereich 1: Krankenkassen-Hebel (Bonus + Zusatzbeitrag) */
    var l1 = level(s2 + s3, 2, 3);
    var t1 = {
      green: 'Du holst deinen Bonus ab und hast den Zusatzbeitrag im Blick – stark! Ein kurzer Jahres-Check reicht.',
      yellow: 'Hier liegt vermutlich noch Geld: Entweder ist der Bonus nicht voll ausgeschöpft oder dein Zusatzbeitrag wurde länger nicht verglichen.',
      red: 'Bonus nicht abgeholt und Zusatzbeitrag nie verglichen – hier können schnell mehrere Hundert Euro pro Jahr liegen bleiben.'
    }[l1];
    if (job === 'beamter') t1 += ' Hinweis: Bist du privat versichert, gelten andere Regeln als bei gesetzlichen Kassen.';
    if (job === 'selbststaendig' && l1 !== 'green') t1 += ' Als Selbstständige:r zahlst du den Beitrag allein – ein Vergleich lohnt sich doppelt.';

    /* Bereich 2: Arbeitgeber- & staatliche Zulagen */
    var s2b = job === 'selbststaendig' ? s5 * 2 : s4 + s5;
    var l2 = level(s2b, 2, 3);
    var t2;
    if (job === 'selbststaendig') {
      t2 = {
        green: 'Du nutzt staatliche Förderung bereits gezielt. Vermögenswirksame Leistungen gibt es für Selbstständige nicht – du machst das Beste daraus.',
        yellow: 'Ohne Arbeitgeberzuschüsse sind staatliche Förderwege für dich umso wichtiger. Prüfe, ob du alle Möglichkeiten nutzt.',
        red: 'Ohne Arbeitgeber gibt es keine VL – umso mehr zählt, dass du staatliche Förderung und steuerliche Vorteile aktiv nutzt.'
      }[l2];
    } else {
      t2 = {
        green: 'VL vom Arbeitgeber und Zulagen sind bei dir im Spiel. Prüfe einmal im Jahr, ob sich Förderhöhen geändert haben.',
        yellow: 'Mindestens ein Baustein ist offen: Entweder sind die VL (bis zu 480 €/Jahr) unklar oder du bist bei Zulagen unsicher.',
        red: 'Hier verschenkst du womöglich bares Geld: VL vom Arbeitgeber und staatliche Zulagen sind noch ungenutzt.'
      }[l2];
      if (job === 'azubi' && l2 !== 'green') t2 += ' Auch Azubis haben oft Anspruch auf VL – frag in der Personalabteilung nach.';
    }

    /* Bereich 3: Zinseszins-Potenzial */
    var l3 = level(s5 * 2 + (s2 === 2 ? 1 : 0), 2, 3);
    var t3 = {
      green: 'Deine Vorsorge läuft. Der Zinseszins arbeitet bereits für dich – dranbleiben ist jetzt der wichtigste Hebel.',
      yellow: 'Du hast angefangen, bist aber unsicher. Kleine Optimierungen wirken über 20–30 Jahre enorm.',
      red: 'Jedes Jahr ohne Start kostet dich Zinseszins. Schon 25 €/Monat machen über die Jahre einen spürbaren Unterschied.'
    }[l3];
    if (job === 'azubi' && l3 !== 'green') t3 += ' Dein größter Vorteil: Zeit. Wer früh startet, braucht später deutlich weniger Eigenbeitrag.';

    return [
      { area: '1. Krankenkassen-Hebel', level: l1, text: t1 },
      { area: '2. Arbeitgeber- & staatliche Zulagen', level: l2, text: t2 },
      { area: '3. Zinseszins-Potenzial', level: l3, text: t3 }
    ];
  }

  function renderResult(container, areas) {
    var list = container.querySelector('[data-ampel]');
    var intro = container.querySelector('[data-result-intro]');
    list.innerHTML = '';
    var reds = 0, yellows = 0;
    areas.forEach(function (r) {
      if (r.level === 'red') reds++;
      if (r.level === 'yellow') yellows++;
      var li = document.createElement('li');
      li.className = 'ampel__item ampel__item--' + r.level;
      var emoji = document.createElement('span');
      emoji.className = 'ampel__emoji';
      emoji.setAttribute('aria-hidden', 'true');
      emoji.textContent = LEVELS[r.level].emoji;
      var area = document.createElement('span');
      area.className = 'ampel__area';
      area.textContent = r.area;
      var label = document.createElement('strong');
      label.className = 'ampel__label';
      label.textContent = LEVELS[r.level].label;
      var text = document.createElement('p');
      text.className = 'ampel__text';
      text.textContent = r.text;
      li.append(emoji, area, label, text);
      list.appendChild(li);
    });
    if (intro) {
      intro.textContent = reds >= 2
        ? 'Gute Nachricht: Bei dir gibt es mehrere Hebel, die du schnell umlegen kannst.'
        : (reds + yellows) > 0
          ? 'Du bist teilweise gut aufgestellt – an einzelnen Stellen lohnt sich ein zweiter Blick.'
          : 'Respekt – du nutzt die wichtigsten Hebel bereits. Die Checkliste hilft dir, dranzubleiben.';
    }
  }

  var quiz = document.querySelector('[data-quiz]');
  if (quiz) {
    var steps = Array.prototype.slice.call(quiz.querySelectorAll('.quiz__step'));
    var total = steps.length;
    var bar = quiz.querySelector('.progress__bar');
    var progress = quiz.querySelector('.progress');
    var stepText = quiz.querySelector('[data-step-text]');
    var btnBack = quiz.querySelector('[data-quiz-back]');
    var btnNext = quiz.querySelector('[data-quiz-next]');
    var nav = quiz.querySelector('.quiz__nav');
    var privacy = quiz.querySelector('.quiz__privacy');
    var result = quiz.querySelector('.result');
    var current = 0;

    var answerOf = function (i) {
      var checked = steps[i].querySelector('input:checked');
      return checked ? checked.value : null;
    };

    var show = function (i, focus) {
      current = i;
      steps.forEach(function (s, idx) {
        var active = idx === i;
        s.hidden = !active;
        s.classList.toggle('is-active', active);
      });
      var pct = Math.round(((i + 1) / total) * 100);
      bar.style.width = pct + '%';
      progress.setAttribute('aria-valuenow', String(i + 1));
      stepText.innerHTML = 'Frage <strong>' + (i + 1) + '</strong> von ' + total;
      btnBack.hidden = i === 0;
      btnNext.innerHTML = i === total - 1 ? 'Auswertung anzeigen&nbsp;→' : 'Weiter&nbsp;→';
      btnNext.disabled = !answerOf(i);
      if (focus) {
        var first = steps[i].querySelector('input:checked') || steps[i].querySelector('input');
        if (first) first.focus({ preventScroll: true });
      }
    };

    var finish = function () {
      var answers = {};
      steps.forEach(function (s, idx) { answers['q' + (idx + 1)] = answerOf(idx); });
      var areas = evaluate(answers);
      renderResult(result, areas);

      steps.forEach(function (s) { s.hidden = true; s.classList.remove('is-active'); });
      nav.hidden = true;
      if (privacy) privacy.hidden = true;
      result.hidden = false;
      bar.style.width = '100%';
      progress.setAttribute('aria-valuenow', String(total));
      stepText.innerHTML = '<strong>Deine Auswertung</strong>';

      var summary = areas.map(function (r) {
        return LEVELS[r.level].emoji + ' ' + r.area + ': ' + LEVELS[r.level].label;
      }).join(' | ');
      store(STORE_KEY, JSON.stringify({ areas: areas.map(function (r) {
        return { area: r.area, level: r.level, label: LEVELS[r.level].label };
      }), summary: summary }));


      var title = result.querySelector('.result__title');
      if (title) { title.setAttribute('tabindex', '-1'); title.focus({ preventScroll: true }); }
      var top = quiz.getBoundingClientRect().top + window.scrollY - (header ? header.offsetHeight : 0) - 12;
      if (quiz.getBoundingClientRect().top < 0) window.scrollTo({ top: top, behavior: 'smooth' });
    };

    steps.forEach(function (s, idx) {
      s.addEventListener('change', function () {
        btnNext.disabled = false;
        // Auto-Weiter beim ersten Beantworten – fühlt sich flüssig an
        if (!s.dataset.answered) {
          s.dataset.answered = '1';
          setTimeout(function () {
            if (current !== idx) return;
            if (idx < total - 1) show(idx + 1, true); else finish();
          }, 320);
        }
      });
    });

    btnNext.addEventListener('click', function () {
      if (!answerOf(current)) return;
      if (current < total - 1) show(current + 1, true); else finish();
    });
    btnBack.addEventListener('click', function () { if (current > 0) show(current - 1, true); });

    var restart = quiz.querySelector('[data-quiz-restart]');
    if (restart) restart.addEventListener('click', function () {
      quiz.querySelectorAll('input').forEach(function (i) { i.checked = false; });
      steps.forEach(function (s) { delete s.dataset.answered; });
      result.hidden = true;
      nav.hidden = false;
      if (privacy) privacy.hidden = false;
      show(0, true);
    });

    // Option A: zum Opt-in scrollen und Vornamen fokussieren
    var toOptin = quiz.querySelector('[data-to-optin]');
    if (toOptin) toOptin.addEventListener('click', function () {
      setTimeout(function () {
        var f = document.getElementById('vorname');
        if (f) f.focus({ preventScroll: true });
      }, 500);
    });

    show(0, false);
  }

  /* ---------- 3) Formulare --------------------------------------------- */

  function isTestMode(form) {
    var action = (form.getAttribute('action') || '').trim();
    return action === '' || action === '#';
  }

  function errorElFor(field) {
    var ids = (field.getAttribute('aria-describedby') || '').split(/\s+/);
    for (var i = 0; i < ids.length; i++) {
      var el = ids[i] && document.getElementById(ids[i]);
      if (el && el.classList.contains('field-error')) return el;
    }
    return null;
  }

  function validateField(field) {
    var valid = true;
    if (field.type === 'checkbox') {
      valid = !field.required || field.checked;
    } else {
      var v = (field.value || '').trim();
      if (field.required && v === '') valid = false;
      if (valid && field.type === 'email' && v !== '') valid = EMAIL_RE.test(v);
      if (valid && field.type === 'tel' && v !== '') {
        valid = v.replace(/\D/g, '').length >= 6 && /^[+\d\s()\/-]+$/.test(v);
      }
      if (valid && field.minLength > 0 && v.length < field.minLength) valid = false;
    }
    field.setAttribute('aria-invalid', valid ? 'false' : 'true');
    var err = errorElFor(field);
    if (err) err.classList.toggle('is-visible', !valid);
    return valid;
  }

  function validateForm(form) {
    var firstInvalid = null;
    form.querySelectorAll('input:not([type="hidden"]):not(.hp-input), select, textarea').forEach(function (f) {
      if (!validateField(f) && !firstInvalid) firstInvalid = f;
    });
    if (firstInvalid) firstInvalid.focus();
    return !firstInvalid;
  }

  function isSpam(form) {
    var hp = form.querySelector('.hp-input');
    return hp && hp.value.trim() !== '';
  }

  function setLoading(btn, loading) {
    if (!btn) return;
    if (loading) {
      btn.dataset.label = btn.innerHTML;
      btn.textContent = 'Wird gesendet …';
      btn.disabled = true;
      btn.classList.add('is-loading');
    } else {
      if (btn.dataset.label) btn.innerHTML = btn.dataset.label;
      btn.disabled = false;
      btn.classList.remove('is-loading');
    }
  }

  function sendAjax(form) {
    return fetch(form.action, {
      method: (form.getAttribute('method') || 'POST').toUpperCase(),
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res;
    });
  }

  function bindLiveValidation(form) {
    form.querySelectorAll('input, select, textarea').forEach(function (f) {
      var evt = (f.type === 'checkbox' || f.tagName === 'SELECT') ? 'change' : 'blur';
      f.addEventListener(evt, function () { if (f.hasAttribute('aria-invalid')) validateField(f); });
      f.addEventListener('input', function () { if (f.getAttribute('aria-invalid') === 'true') validateField(f); });
    });
  }

  /* Opt-in (index.html) */
  var optin = document.querySelector('form[data-form="optin"]');
  if (optin) {
    bindLiveValidation(optin);
    optin.addEventListener('submit', function (e) {
      var mode = optin.dataset.submitMode || 'ajax';
      var redirect = optin.dataset.redirect || 'danke.html';
      var errorBox = optin.querySelector('.form-error-msg');
      if (errorBox) errorBox.classList.remove('is-visible');

      if (!validateForm(optin)) { e.preventDefault(); return; }

      var nameField = optin.querySelector('[data-firstname]');
      if (nameField) store('dg_vorname', nameField.value.trim().slice(0, 40));

      if (isSpam(optin) || isTestMode(optin)) { e.preventDefault(); window.location.href = redirect; return; }
      if (mode === 'native') return;

      e.preventDefault();
      var btn = optin.querySelector('button[type="submit"]');
      setLoading(btn, true);
      sendAjax(optin)
        .then(function () { window.location.href = redirect; })
        .catch(function () { setLoading(btn, false); if (errorBox) errorBox.classList.add('is-visible'); });
    });
  }

  /* Danke-Seite: Begrüßung je nach Herkunft */
  var thanks = document.querySelector('[data-thanks]');
  if (thanks) {
    var vorname = load('dg_vorname');
    var eyebrow = thanks.querySelector('[data-thanks-eyebrow]');
    var h1 = thanks.querySelector('[data-thanks-title]');
    if (vorname) {
      h1.textContent = 'Geschafft, ' + vorname + '! Deine Checkliste ist bereit.';
    } else if (window.location.hash === '#termin') {
      // Direkt aus dem Check gekommen (Option B) – ohne Newsletter-Eintragung
      if (eyebrow) eyebrow.textContent = 'Dein nächster Schritt';
      h1.textContent = 'Deine Checkliste ist bereit.';
      var lead = thanks.querySelector('[data-thanks-lead]');
      if (lead) lead.textContent = 'Lade dir die 2-Seiten-Checkliste direkt herunter – und frag weiter unten deinen kostenlosen 30-Minuten-Check an.';
    }
  }

  /* Danke-Seite: Ampel-Ergebnis anzeigen + optional mitsenden */
  var saved = null;
  try { saved = JSON.parse(load(STORE_KEY) || 'null'); } catch (e) { saved = null; }

  var mini = document.querySelector('[data-mini-ampel]');
  if (mini && saved && saved.areas) {
    saved.areas.forEach(function (r) {
      var li = document.createElement('li');
      li.textContent = (LEVELS[r.level] ? LEVELS[r.level].emoji : '') + ' ' + r.area + ': ' + r.label;
      mini.appendChild(li);
    });
    mini.hidden = false;
  }
  var ampelOptWrap = document.querySelector('[data-ampel-optin]');
  if (ampelOptWrap && saved && saved.summary) ampelOptWrap.hidden = false;

  /* PDF-Verfügbarkeit prüfen */
  var pdfBtn = document.querySelector('[data-pdf-download]');
  var pdfHint = document.querySelector('[data-pdf-hint]');
  if (pdfBtn && pdfHint) {
    var showHint = function () { pdfHint.hidden = false; };
    if (window.location.protocol === 'file:' || !window.fetch) {
      showHint();
    } else {
      fetch(pdfBtn.getAttribute('href'), { method: 'HEAD', cache: 'no-store' })
        .then(function (res) {
          var type = res.headers.get('content-type') || '';
          if (!res.ok || type.indexOf('pdf') === -1) showHint();
        })
        .catch(showHint);
    }
  }

  /* 30-Minuten-Check (danke.html) */
  var check = document.querySelector('form[data-form="check"]');
  if (check) {
    bindLiveValidation(check);
    var success = document.querySelector('[data-check-success]');
    var ampelBox = check.querySelector('#ampel-mitsenden');
    var ampelField = check.querySelector('[name="ampel_ergebnis"]');

    var showSuccess = function () {
      check.hidden = true;
      if (success) {
        success.hidden = false;
        success.setAttribute('tabindex', '-1');
        success.focus();
        success.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    };

    check.addEventListener('submit', function (e) {
      var mode = check.dataset.submitMode || 'ajax';
      var errorBox = check.querySelector('.form-error-msg');
      if (errorBox) errorBox.classList.remove('is-visible');

      // Ampel-Ergebnis NUR mitsenden, wenn die freiwillige Checkbox angehakt ist
      if (ampelField) {
        ampelField.value = (ampelBox && ampelBox.checked && saved && saved.summary) ? saved.summary : '';
        ampelField.disabled = !ampelField.value;
      }

      if (!validateForm(check)) { e.preventDefault(); return; }
      if (isSpam(check) || isTestMode(check)) { e.preventDefault(); showSuccess(); return; }
      if (mode === 'native') return;

      e.preventDefault();
      var btn = check.querySelector('button[type="submit"]');
      setLoading(btn, true);
      sendAjax(check)
        .then(showSuccess)
        .catch(function () { setLoading(btn, false); if (errorBox) errorBox.classList.add('is-visible'); });
    });
  }
})();
