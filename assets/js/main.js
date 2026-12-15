/* ==========================================================================
   Dein Geldhebel – Vanilla JS (keine Frameworks, keine externen Abhängigkeiten)

   Formular-Logik:
   - Solange ein Formular KEIN action-Attribut hat (oder action="#"),
     läuft es im TESTMODUS: Validierung + Weiterleitung / Bestätigungsmeldung,
     es werden keine Daten übertragen.
   - Sobald eine Form-Action (z. B. Formspree oder Brevo) eingetragen ist,
     werden die Daten gesendet:
       data-submit-mode="ajax"   → per fetch() im Hintergrund (ideal für Formspree)
       data-submit-mode="native" → klassisches Absenden (ideal für Brevo-Formulare,
                                    Weiterleitung auf danke.html in Brevo einstellen)
   ========================================================================== */
(function () {
  'use strict';

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /* ---------- Footer-Jahr ---------------------------------------------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- Hilfsfunktionen ------------------------------------------ */
  function isTestMode(form) {
    var action = (form.getAttribute('action') || '').trim();
    return action === '' || action === '#';
  }

  function errorElFor(field) {
    var id = field.getAttribute('aria-describedby');
    if (!id) return null;
    // aria-describedby kann mehrere IDs enthalten – nimm die Fehler-ID
    var ids = id.split(/\s+/);
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (el && el.classList.contains('field-error')) return el;
    }
    return null;
  }

  function setFieldState(field, valid) {
    field.setAttribute('aria-invalid', valid ? 'false' : 'true');
    var err = errorElFor(field);
    if (err) err.classList.toggle('is-visible', !valid);
  }

  function validateField(field) {
    var valid = true;
    if (field.type === 'checkbox') {
      valid = !field.required || field.checked;
    } else {
      var value = (field.value || '').trim();
      if (field.required && value === '') valid = false;
      if (valid && field.type === 'email' && value !== '') valid = EMAIL_RE.test(value);
      if (valid && field.type === 'tel' && value !== '') {
        valid = value.replace(/[^\d]/g, '').length >= 6 && /^[+\d\s()\/-]+$/.test(value);
      }
      if (valid && field.minLength > 0 && value.length < field.minLength) valid = false;
    }
    setFieldState(field, valid);
    return valid;
  }

  function validateForm(form) {
    var fields = form.querySelectorAll('input:not([type="hidden"]):not(.hp-input), select, textarea');
    var firstInvalid = null;
    fields.forEach(function (f) {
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
      btn.innerHTML = 'Wird gesendet …';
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
    form.querySelectorAll('input, select').forEach(function (f) {
      var evt = (f.type === 'checkbox' || f.tagName === 'SELECT') ? 'change' : 'blur';
      f.addEventListener(evt, function () {
        if (f.getAttribute('aria-invalid') !== null) validateField(f);
      });
      f.addEventListener('input', function () {
        if (f.getAttribute('aria-invalid') === 'true') validateField(f);
      });
    });
  }

  /* ---------- 1) Opt-in-Formular (index.html) -------------------------- */
  var optin = document.querySelector('form[data-form="optin"]');
  if (optin) {
    bindLiveValidation(optin);
    optin.addEventListener('submit', function (e) {
      var mode = optin.dataset.submitMode || 'ajax';
      var redirect = optin.dataset.redirect || 'danke.html';
      var errorBox = optin.querySelector('.form-error-msg');
      if (errorBox) errorBox.classList.remove('is-visible');

      if (!validateForm(optin)) { e.preventDefault(); return; }

      // Vornamen für die persönliche Ansprache auf der Danke-Seite merken
      try {
        var nameField = optin.querySelector('[data-firstname]');
        if (nameField) sessionStorage.setItem('dg_vorname', nameField.value.trim().slice(0, 40));
      } catch (err) { /* sessionStorage nicht verfügbar – egal */ }

      if (isSpam(optin)) { e.preventDefault(); window.location.href = redirect; return; }

      if (isTestMode(optin)) {
        e.preventDefault();
        window.location.href = redirect;
        return;
      }

      if (mode === 'native') return; // Browser sendet das Formular selbst ab

      e.preventDefault();
      var btn = optin.querySelector('button[type="submit"]');
      setLoading(btn, true);
      sendAjax(optin)
        .then(function () { window.location.href = redirect; })
        .catch(function () {
          setLoading(btn, false);
          if (errorBox) errorBox.classList.add('is-visible');
        });
    });
  }

  /* ---------- 2) Danke-Seite: Personalisierung ------------------------- */
  var nameSlot = document.querySelector('[data-name-slot]');
  if (nameSlot) {
    try {
      var vorname = sessionStorage.getItem('dg_vorname');
      if (vorname) nameSlot.textContent = ', ' + vorname;
    } catch (err) { /* ignorieren */ }
  }

  /* ---------- 3) Danke-Seite: PDF-Verfügbarkeit prüfen ----------------- */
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

  /* ---------- 4) Qualifizierungs-Formular (danke.html) ----------------- */
  var check = document.querySelector('form[data-form="check"]');
  if (check) {
    bindLiveValidation(check);
    var success = document.querySelector('[data-check-success]');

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

      if (!validateForm(check)) { e.preventDefault(); return; }
      if (isSpam(check)) { e.preventDefault(); showSuccess(); return; }
      if (isTestMode(check)) { e.preventDefault(); showSuccess(); return; }
      if (mode === 'native') return;

      e.preventDefault();
      var btn = check.querySelector('button[type="submit"]');
      setLoading(btn, true);
      sendAjax(check)
        .then(showSuccess)
        .catch(function () {
          setLoading(btn, false);
          if (errorBox) errorBox.classList.add('is-visible');
        });
    });
  }
})();
