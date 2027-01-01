/* Ingo der Finanzflamingo – gemeinsame Seiten-Skripte (Header, Einblend-Effekte, Mobile-Navigation) */
    // Design-Update: Header beim Scrollen, Fortschrittsbalken, aktive Navigation, Einblend-Effekte, Zähler
    (function () {
      const header = document.querySelector('header');
      const bar = document.getElementById('scroll-progress');
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      function onScroll() {
        const y = window.scrollY;
        header.classList.toggle('scrolled', y > 24);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      }
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();

      // Aktiven Menüpunkt markieren
      const links = Array.from(document.querySelectorAll('.nav-links a[href^="#"]:not(.btn-gold), .mobile-menu li a[href^="#"]'));
      const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
      if ('IntersectionObserver' in window) {
        const navObs = new IntersectionObserver(entries => {
          entries.forEach(e => {
            if (!e.isIntersecting) return;
            links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
          });
        }, { rootMargin: '-45% 0px -50% 0px' });
        sections.forEach(s => navObs.observe(s));
      }

      // Einblend-Effekte beim Scrollen
      const groups = [
        ['.block .section-head', ''],
        ['.grid-3 > *', ''],
        ['.grid-2 > *', ''],
        ['.kk-banner', 'zoom'],
        ['.hebel-tabs', ''],
        ['#rechner .hebel-panel.active', 'zoom'],
        ['.avd-subhead', ''],
        ['.avd-intro', ''],
        ['.avd-foerder', ''],
        ['.avd-example', ''],
        ['.avd-table-wrap', 'zoom'],
        ['.avd-check li', 'from-left'],
        ['.avd-hebel', 'zoom'],
        ['.optin-box', 'zoom'],
        ['#faq details', '']
      ];
      const items = [];
      groups.forEach(([sel, variant]) => {
        document.querySelectorAll(sel).forEach(el => {
          if (el.classList.contains('reveal')) return;
          // Kleine Staffelung innerhalb einer Gruppe von Geschwistern
          const sibs = Array.from(el.parentElement.children).filter(c => c.matches(sel));
          const idx = Math.max(0, sibs.indexOf(el));
          el.classList.add('reveal');
          if (variant) el.classList.add(variant);
          el.style.setProperty('--reveal-delay', `${Math.min(idx, 6) * 0.08}s`);
          items.push(el);
        });
      });

      if (reduce || !('IntersectionObserver' in window)) {
        items.forEach(el => el.classList.add('in'));
      } else {
        const obs = new IntersectionObserver(entries => {
          entries.forEach(e => {
            if (!e.isIntersecting) return;
            const el = e.target;
            el.classList.add('in');
            obs.unobserve(el);
            // Nach dem Einblenden aufräumen, damit Hover-Effekte wieder normal greifen
            const delay = parseFloat(el.style.getPropertyValue('--reveal-delay')) || 0;
            setTimeout(() => {
              el.classList.remove('reveal', 'in', 'zoom', 'from-left');
              el.style.removeProperty('--reveal-delay');
            }, 800 + delay * 1000);
          });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        items.forEach(el => obs.observe(el));
      }

      // Zahlen hochzählen (Förder-Kacheln)
      function countUp(el) {
        const m = el.textContent.match(/(\d+)/);
        if (!m || reduce) return;
        const target = Number(m[1]);
        const before = el.textContent.slice(0, m.index), after = el.textContent.slice(m.index + m[1].length);
        const start = performance.now(), dur = 1100;
        (function tick(t) {
          const p = Math.min(1, (t - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = before + Math.round(target * eased) + after;
          if (p < 1) requestAnimationFrame(tick);
        })(start);
      }
      if ('IntersectionObserver' in window) {
        const cObs = new IntersectionObserver(entries => {
          entries.forEach(e => { if (e.isIntersecting) { countUp(e.target); cObs.unobserve(e.target); } });
        }, { threshold: 0.6 });
        document.querySelectorAll('.avd-foerder-big span').forEach(el => cObs.observe(el));
      }
    })();
  
    // Mobile Navigation: Menü, Nach-oben-Knopf, einklappbare Bereiche
    (function () {
      const mq = window.matchMedia('(max-width: 768px)');
      const toggle = document.getElementById('nav-toggle');
      const menu = document.getElementById('mobile-menu');
      const backdrop = document.getElementById('menu-backdrop');
      const toTop = document.getElementById('to-top');

      function setMenu(open) {
        menu.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
        backdrop.classList.toggle('show', open);
      }
      toggle.addEventListener('click', () => setMenu(menu.hidden));
      backdrop.addEventListener('click', () => setMenu(false));
      menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); }
      });
      mq.addEventListener('change', e => { if (!e.matches) setMenu(false); });

      function onScroll() { toTop.classList.toggle('show', window.scrollY > 700); }
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
      toTop.addEventListener('click', () => {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      });

      // Einklappbare Bereiche nur auf dem Handy
      const folds = Array.from(document.querySelectorAll('.m-fold'));
      function syncFolds() {
        folds.forEach(f => {
          const btn = f.querySelector('.m-fold-btn');
          if (mq.matches) {
            btn.removeAttribute('tabindex');
            btn.setAttribute('aria-expanded', String(f.classList.contains('open')));
          } else {
            btn.setAttribute('tabindex', '-1');
            btn.removeAttribute('aria-expanded');
          }
        });
      }
      folds.forEach(f => {
        f.querySelector('.m-fold-btn').addEventListener('click', () => {
          if (!mq.matches) return;
          f.classList.toggle('open');
          syncFolds();
        });
      });
      mq.addEventListener('change', syncFolds);
      syncFolds();
    })();
  
/* Weiche Seitenübergänge: beim Klick auf interne Links kurz ausblenden, neue Seite blendet ein */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  const root = document.documentElement;

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
    // Sprung innerhalb derselben Seite: normal scrollen lassen
    if (url.pathname === location.pathname && url.search === location.search) return;
    e.preventDefault();
    a.classList.add('is-pressed');
    root.classList.add('page-leaving');
    setTimeout(() => { location.href = url.href; }, 220);
  });

  // Zurück-Taste (Seite aus dem Zwischenspeicher): Ausblend-Zustand zurücksetzen
  window.addEventListener('pageshow', () => {
    root.classList.remove('page-leaving');
    document.querySelectorAll('.is-pressed').forEach((el) => el.classList.remove('is-pressed'));
  });
})();
