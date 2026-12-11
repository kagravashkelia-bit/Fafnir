/* ============================================================================
   FAFNIR — WEBSITE BEHAVIOUR
   Navigation toggle, scroll-spy, reveal-on-scroll, and code-copy affordance.
   ============================================================================ */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Mobile navigation toggle
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById('navToggle');
  const globalNavLinks = document.getElementById('globalNavLinks');

  function closeMenu(returnFocus) {
    if (!navToggle || !globalNavLinks) return;
    globalNavLinks.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    if (returnFocus) navToggle.focus();
  }

  function openMenu() {
    if (!navToggle || !globalNavLinks) return;
    globalNavLinks.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
    const firstLink = globalNavLinks.querySelector('a');
    if (firstLink) firstLink.focus();
  }

  if (navToggle && globalNavLinks) {
    navToggle.addEventListener('click', () => {
      if (globalNavLinks.classList.contains('is-open')) {
        closeMenu(false);
      } else {
        openMenu();
      }
    });

    globalNavLinks.addEventListener('click', (event) => {
      if (event.target instanceof Element && event.target.closest('a')) {
        closeMenu(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && globalNavLinks.classList.contains('is-open')) {
        closeMenu(true);
      }
    });

    window.addEventListener(
      'resize',
      () => {
        if (window.innerWidth > 833 && globalNavLinks.classList.contains('is-open')) {
          closeMenu(false);
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     Reveal on scroll (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealTargets = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
  );

  revealTargets.forEach((element) => revealObserver.observe(element));

  /* ------------------------------------------------------------------------
     Scroll-spy for the frosted sub-navigation
     ------------------------------------------------------------------------ */
  const subNavAnchors = document.querySelectorAll('#subNavLinks a');
  const trackedSections = new Map();

  subNavAnchors.forEach((anchor) => {
    const hash = anchor.getAttribute('href');
    if (!hash || !hash.startsWith('#')) return;
    const section = document.querySelector(hash);
    if (section) trackedSections.set(section.id, anchor);
  });

  const spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const anchor = trackedSections.get(entry.target.id);
        if (!anchor || !entry.isIntersecting) return;
        subNavAnchors.forEach((link) => {
          link.classList.remove('is-active');
          link.removeAttribute('aria-current');
        });
        anchor.classList.add('is-active');
        anchor.setAttribute('aria-current', 'true');
      });
    },
    { rootMargin: '-35% 0px -55% 0px' }
  );

  trackedSections.forEach((_anchor, id) => {
    const section = document.getElementById(id);
    if (section) spyObserver.observe(section);
  });

  /* ------------------------------------------------------------------------
     Copy-to-clipboard on code windows
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.code-window').forEach((windowEl) => {
    const button = windowEl.querySelector('.copy-btn');
    const pre = windowEl.querySelector('.code-window__body');
    if (!button || !pre) return;

    let resetTimer = null;

    button.addEventListener('click', async () => {
      try {
        if (!navigator.clipboard || !navigator.clipboard.writeText) {
          throw new Error('Clipboard API unavailable');
        }
        await navigator.clipboard.writeText(pre.textContent.trim());
        button.textContent = 'Copied';
      } catch {
        button.textContent = 'Error';
      }

      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        button.textContent = 'Copy';
      }, 1800);
    });
  });
})();
