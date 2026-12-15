// ===== Lentera — Floating Accessibility Widget =====
// Mengelola ukuran teks, kontras tinggi, grayscale, spasi baca, pengurangan animasi, serta reset.

(() => {
  const STORAGE_KEY = 'lentera-a11y-prefs';
  const DEFAULT_PREFS = {
    scale: 1,
    contrast: false,
    grayscale: false,
    spacing: false,
    reduceMotion: false
  };

  function loadPrefs() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_PREFS };
      return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_PREFS };
    }
  }

  function savePrefs(prefs) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Abaikan jika storage diblokir
    }
  }

  function initAccessibilityWidget() {
    const fab = document.getElementById('a11y-fab');
    const navBtn = document.getElementById('nav-a11y-btn');
    const panel = document.getElementById('a11y-panel');
    const closeBtn = document.getElementById('a11y-close');
    const resetBtn = document.getElementById('a11y-reset');
    const liveEl = document.getElementById('a11y-live');
    const scaleBtns = Array.from(document.querySelectorAll('[data-a11y-scale]'));
    const toggleBtns = Array.from(document.querySelectorAll('[data-a11y-toggle]'));

    if (!panel || (!fab && !navBtn)) return;

    let prefs = loadPrefs();
    let isOpen = false;

    function announce(message) {
      if (liveEl) liveEl.textContent = message;
    }

    function applyPrefs() {
      const root = document.documentElement;
      root.style.setProperty('--a11y-scale', String(prefs.scale));
      root.classList.toggle('a11y-scaled', prefs.scale !== 1);
      root.classList.toggle('a11y-contrast', Boolean(prefs.contrast));
      root.classList.toggle('a11y-grayscale', Boolean(prefs.grayscale));
      root.classList.toggle('a11y-spacing', Boolean(prefs.spacing));
      root.classList.toggle('a11y-reduce-motion', Boolean(prefs.reduceMotion));

      scaleBtns.forEach((btn) => {
        const val = Number(btn.dataset.a11yScale);
        const active = Math.abs(val - prefs.scale) < 0.01;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      toggleBtns.forEach((btn) => {
        const key = btn.dataset.a11yToggle;
        const active = Boolean(prefs[key]);
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      savePrefs(prefs);
    }

    function setPanelOpen(nextOpen) {
      isOpen = Boolean(nextOpen);
      panel.hidden = !isOpen;
      if (navBtn) navBtn.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) {
        const firstFocus = panel.querySelector('button:not([disabled])');
        firstFocus?.focus();
      }
    }

    fab?.addEventListener('click', (e) => {
      e.stopPropagation();
      setPanelOpen(!isOpen);
    });

    navBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      setPanelOpen(!isOpen);
    });

    closeBtn?.addEventListener('click', () => {
      setPanelOpen(false);
      (navBtn || fab)?.focus();
    });

    scaleBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = Number(btn.dataset.a11yScale) || 1;
        prefs.scale = val;
        applyPrefs();
        announce(`Ukuran teks diatur ke ${Math.round(val * 100)} persen.`);
      });
    });

    toggleBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.a11yToggle;
        if (!key || !(key in prefs)) return;
        prefs[key] = !prefs[key];
        applyPrefs();
        const label = btn.dataset.a11yLabel || key;
        announce(`${label} ${prefs[key] ? 'diaktifkan' : 'dinonaktifkan'}.`);
      });
    });

    resetBtn?.addEventListener('click', () => {
      prefs = { ...DEFAULT_PREFS };
      applyPrefs();
      announce('Seluruh pengaturan aksesibilitas dikembalikan ke awal.');
    });

    document.addEventListener('click', (e) => {
      if (!isOpen) return;
      if (!e.target.closest('#a11y-panel') && !e.target.closest('#nav-a11y-btn')) {
        setPanelOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) {
        setPanelOpen(false);
        (navBtn || fab)?.focus();
      }
    });

    applyPrefs();
  }

  function initNavActiveState() {
    const links = Array.from(document.querySelectorAll('.nav__pill a[href^="#"]'));
    const sections = links.map((link) => document.querySelector(link.getAttribute('href'))).filter(Boolean);
    if (!('IntersectionObserver' in window) || !sections.length) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          const active = link.hash === `#${entry.target.id}`;
          link.classList.toggle('is-active', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-25% 0px -60% 0px', threshold: 0 });
    sections.forEach((section) => observer.observe(section));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { initAccessibilityWidget(); initNavActiveState(); });
  } else {
    initAccessibilityWidget();
    initNavActiveState();
  }
})();
