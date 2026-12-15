/**
 * main.js — Lentera entry point
 * Import order: scene background → viewer controls → GSAP scroll → UI interactions
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

// 1. Background scene (canvas#three-bg)
import './three/scene.js';

// 2. Glasses viewer (#viewer)
import { initViewer } from './three/controls.js';
const viewer = document.getElementById('viewer');
initViewer(viewer);

// 3. Touch feedback for glass controls
(function initGlassTouchFeedback() {
  const targets = document.querySelectorAll(
    '.nav__cta, .voice__actions button, .glasses__panel button:not(.warna)'
  );
  targets.forEach(el => {
    el.addEventListener('touchstart', () => el.classList.add('is-touching'), { passive: true });
    el.addEventListener('touchend', () => el.classList.remove('is-touching'));
    el.addEventListener('touchcancel', () => el.classList.remove('is-touching'));
  });
})();

// 4. GSAP ScrollTrigger & ScrollTo (menghormati prefers-reduced-motion)
(function initGsapScroll() {
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    document.documentElement.classList.add('js-anim');

    // Hero entrance
    gsap.from('.hero__line', {
      y: 22,
      opacity: 0,
      duration: 0.75,
      stagger: 0.1,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });

    // Subtle scrubbed parallax on hero layers
    gsap.to('.strips', {
      y: 36,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 0.6,
      },
    });
    gsap.to('.hero__title', {
      y: -18,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 0.6,
      },
    });

    // Staggered card/group reveals
    const staggerGroups = [
      { container: '.stats', items: '.stat', stagger: 0.1, y: 22 },
      { container: '.steps__list', items: '.step', stagger: 0.08, y: 24 },
      { container: '.tech__groups', items: '.tech__group', stagger: 0.12, y: 22 },
      { container: '.product__grid', items: '.word', stagger: 0.08, y: 18 },
      { container: '.product__grid', items: '.callout', stagger: 0.1, y: 20 },
    ];

    staggerGroups.forEach(({ container, items, stagger, y }) => {
      const parent = document.querySelector(container);
      const targets = parent ? parent.querySelectorAll(items) : [];
      if (!parent || !targets.length) return;
      gsap.from(targets, {
        y,
        opacity: 0,
        duration: 0.65,
        stagger,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: parent,
          start: 'top 88%',
          once: true,
        },
      });
    });

    // Single-element scroll reveals
    gsap.utils
      .toArray('[data-anim="heading"], [data-anim="lead"], [data-anim="glasses"], [data-anim="voice"], [data-anim="table"]')
      .forEach((el) => {
        gsap.from(el, {
          y: 22,
          opacity: 0,
          duration: 0.65,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        });
      });

    // Smooth GSAP anchor scroll (dibatalkan hanya saat user melakukan wheel/touch)
    const header = document.querySelector('.nav');
    const cancelScrollTween = () => gsap.killTweensOf(window);
    window.addEventListener('wheel', cancelScrollTween, { passive: true });
    window.addEventListener('touchstart', cancelScrollTween, { passive: true });

    const onAnchorClick = (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.getElementById(hash.slice(1));
      if (!target) return;

      e.preventDefault();
      const offsetY = (header ? header.offsetHeight : 76) + 16;
      gsap.to(window, {
        duration: 0.85,
        scrollTo: { y: target, offsetY, autoKill: false },
        ease: 'power3.out',
        onComplete: () => {
          history.replaceState(null, '', hash);
          ScrollTrigger.refresh();
        },
      });
    };
    document.addEventListener('click', onAnchorClick);

    // Refresh ScrollTrigger when async React simulator or fonts settle
    let refreshTimer = 0;
    const scheduleRefresh = () => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 120);
    };
    const ro = new ResizeObserver(scheduleRefresh);
    ro.observe(document.body);
    document.fonts?.ready.then(scheduleRefresh);

    return () => {
      document.documentElement.classList.remove('js-anim');
      document.removeEventListener('click', onAnchorClick);
      window.removeEventListener('wheel', cancelScrollTween);
      window.removeEventListener('touchstart', cancelScrollTween);
      ro.disconnect();
      clearTimeout(refreshTimer);
    };
  });
})();

// 5. Responsive Popover Navbar + Scrollspy + Header Scroll State
(function initNavAndScrollspy() {
  const header = document.querySelector('.nav');
  const navMenu = document.getElementById('nav-menu');
  const menuBtn = document.querySelector('.nav__menu-btn');
  const navLinks = navMenu ? Array.from(navMenu.querySelectorAll('a[href^="#"]')) : [];
  const wideMql = window.matchMedia('(min-width: 769px)');
  const supportsPopover = typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'popover');

  function closeMobileMenu() {
    if (!navMenu) return;
    if (supportsPopover && navMenu.hasAttribute('popover')) {
      if (navMenu.matches(':popover-open')) navMenu.hidePopover();
    } else {
      navMenu.classList.remove('is-open');
    }
  }

  function syncNavMode() {
    if (!navMenu) return;
    if (wideMql.matches) {
      navMenu.removeAttribute('popover');
      navMenu.classList.remove('is-collapsible', 'is-open');
    } else if (supportsPopover) {
      navMenu.setAttribute('popover', 'auto');
      navMenu.classList.remove('is-collapsible', 'is-open');
    } else {
      navMenu.removeAttribute('popover');
      navMenu.classList.add('is-collapsible');
    }
  }

  syncNavMode();
  wideMql.addEventListener('change', syncNavMode);

  if (menuBtn && navMenu && !supportsPopover) {
    menuBtn.addEventListener('click', () => {
      navMenu.classList.toggle('is-open');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMobileMenu();
    });
  }

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (!wideMql.matches) closeMobileMenu();
    });
  });

  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 16);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Scrollspy aria-current="location" (reset saat berada di hero paling atas)
  const heroSection = document.getElementById('home');
  const sections = navLinks
    .map(link => {
      const id = link.getAttribute('href')?.slice(1);
      const target = id ? document.getElementById(id) : null;
      return target ? { link, target } : null;
    })
    .filter(Boolean);

  if (sections.length) {
    const updateScrollSpy = () => {
      const marker = window.scrollY + window.innerHeight * 0.35;
      if (heroSection && marker < heroSection.offsetTop + heroSection.offsetHeight * 0.75) {
        navLinks.forEach(link => link.removeAttribute('aria-current'));
        return;
      }

      let active = null;
      for (const item of sections) {
        const top = item.target.getBoundingClientRect().top + window.scrollY;
        if (marker >= top - 40) active = item.link;
      }

      navLinks.forEach(link => {
        if (link === active) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    updateScrollSpy();
    window.addEventListener('scroll', updateScrollSpy, { passive: true });
    window.addEventListener('resize', updateScrollSpy, { passive: true });
  }
})();

// 6. Hero gallery pause/play control (WCAG 2.2.2)
(function initGalleryToggle() {
  const strips = document.querySelector('.strips');
  const toggleBtn = document.getElementById('strips-toggle');
  if (!strips || !toggleBtn) return;

  const labelEl = toggleBtn.querySelector('span:last-child');
  toggleBtn.addEventListener('click', () => {
    const paused = strips.classList.toggle('is-paused');
    if (labelEl) labelEl.textContent = paused ? 'Putar galeri' : 'Jeda galeri';
    toggleBtn.setAttribute('aria-label', paused ? 'Putar animasi galeri' : 'Jeda animasi galeri');
  });
})();

// 7. Contact form handler
(function initContactForm() {
  const form = document.getElementById('contact-form');
  const status = document.getElementById('contact-status');
  if (!form || !status) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('#contact-name')?.value.trim();
    const email = form.querySelector('#contact-email')?.value.trim();
    const message = form.querySelector('#contact-message')?.value.trim();

    if (!name || !email || !message) {
      status.textContent = 'Mohon lengkapi nama, email, dan pesan Anda.';
      return;
    }

    status.textContent = `Terima kasih, ${name}. Pesan Anda telah dicatat.`;
    form.reset();
  });
})();
