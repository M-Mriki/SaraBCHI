/* =========================================================
   Cabinet Dentaire Fès – scripts
   ========================================================= */
(() => {
  'use strict';

  // ---- À personnaliser ----
  const CONFIG = {
    whatsapp: '212603710593',            // numéro WhatsApp sans + ni 0 initial
    // 0 = dimanche … 6 = samedi ; heures au format décimal
    hours: { 1:[9,18], 2:[9,18], 3:[9,18], 4:[9,18], 5:[9,18], 6:[9,13] }
  };

  const root = document.documentElement;

  /* ---------- Thème clair / sombre ---------- */
  const storedTheme = (() => { try { return localStorage.getItem('theme'); } catch (e) { return null; } })();
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = storedTheme || (prefersDark ? 'dark' : 'light');
  document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    });
  });

  /* ---------- Header au scroll + bouton haut ---------- */
  const header = document.getElementById('siteHeader');
  const toTop = document.getElementById('toTop');
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 20);
    toTop.classList.toggle('show', y > 600);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0 }));

  /* ---------- Lien actif dans le menu ---------- */
  const links = [...document.querySelectorAll('.navbar-nav .nav-link')];
  const sections = links.map(l => document.querySelector(l.getAttribute('href'))).filter(Boolean);
  const navObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => navObs.observe(s));

  /* ---------- Apparition au scroll ---------- */
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 70 + 'ms';
    revealObs.observe(el);
  });

  /* ---------- Compteurs ---------- */
  const countObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, end = +el.dataset.count, dur = 1600, start = performance.now();
      const isYear = end > 1900 && end < 2100;
      const step = now => {
        const p = Math.min((now - start) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
        const val = Math.round(end * eased);
        el.textContent = isYear ? val : val.toLocaleString('fr-FR');
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      countObs.unobserve(el);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach(el => countObs.observe(el));

  /* ---------- Ouvert / fermé maintenant (heure du Maroc) ---------- */
  const status = document.getElementById('openStatus');
  if (status) {
    const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Casablanca' }));
    const h = now.getHours() + now.getMinutes() / 60;
    const today = CONFIG.hours[now.getDay()];
    const open = today && h >= today[0] && h < today[1];
    status.textContent = open ? '● Ouvert maintenant' : '● Fermé actuellement – écrivez-nous sur WhatsApp';
    status.classList.toggle('is-closed', !open);
  }

  /* ---------- Formulaire RDV → WhatsApp ---------- */
  const form = document.getElementById('rdvForm');
  if (form) {
    const steps = form.querySelectorAll('.form-step');
    const dots = form.querySelectorAll('.progress-steps span');
    const dateInput = form.querySelector('#fDate');
    if (dateInput) dateInput.min = new Date().toISOString().split('T')[0];

    const go = n => {
      steps.forEach(s => s.classList.toggle('active', +s.dataset.step === n));
      dots.forEach((d, i) => d.classList.toggle('active', i < n));
    };
    const valid = stepEl => {
      let ok = true;
      stepEl.querySelectorAll('[required]').forEach(f => {
        const good = f.checkValidity();
        f.classList.toggle('is-invalid', !good);
        if (!good && ok) { f.focus(); ok = false; }
      });
      return ok;
    };

    form.querySelector('[data-next]').addEventListener('click', () => { if (valid(steps[0])) go(2); });
    form.querySelector('[data-prev]').addEventListener('click', () => go(1));
    form.querySelector('[data-reset]').addEventListener('click', () => { form.reset(); go(1); });

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!valid(steps[1])) return;
      const d = Object.fromEntries(new FormData(form));
      const txt =
        `Bonjour Dr BCHI, je souhaite prendre rendez-vous.%0A%0A` +
        `👤 Nom : ${encodeURIComponent(d.name)}%0A` +
        `📞 Téléphone : ${encodeURIComponent(d.phone)}%0A` +
        `🦷 Soin : ${encodeURIComponent(d.care)}%0A` +
        (d.date ? `📅 Date souhaitée : ${encodeURIComponent(d.date)}%0A` : '') +
        (d.message ? `💬 Message : ${encodeURIComponent(d.message)}` : '');
      window.open(`https://wa.me/${CONFIG.whatsapp}?text=${txt}`, '_blank', 'noopener');
      go(3);
    });
  }


  /* ---------- Fancybox ---------- */
  window.addEventListener('load', () => {
    if (window.Fancybox) {
      Fancybox.bind('[data-fancybox]', {
        Thumbs: { type: 'classic' },
        Toolbar: { display: { left: ['infobar'], right: ['slideshow', 'fullscreen', 'close'] } },
        l10n: { CLOSE: 'Fermer', NEXT: 'Suivant', PREV: 'Précédent' }
      });
    }
  });

  /* ---------- Année ---------- */
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
