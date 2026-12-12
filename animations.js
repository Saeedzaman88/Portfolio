/* ============================================================================
   Animation Utilities - Vanilla, lightweight, reduced-motion aware
   ============================================================================ */

(function () {
  'use strict';

  // ===========================================================================
  // Reduced Motion Detection
  // ===========================================================================
  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ===========================================================================
  // Easing Functions
  // ===========================================================================
  const Easing = {
    // Standard
    easeOutCubic: t => 1 - Math.pow(1 - t, 3),
    easeOutQuart: t => 1 - Math.pow(1 - t, 4),
    easeOutQuint: t => 1 - Math.pow(1 - t, 5),
    easeOutExpo: t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t),
    easeOutCirc: t => Math.sqrt(1 - Math.pow(t - 1, 2)),

    // Spring-like
    easeOutBack: t => {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },
    easeOutElastic: t => {
      if (t === 0) return 0;
      if (t === 1) return 1;
      const c4 = (2 * Math.PI) / 3;
      return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
    },

    // Entrance
    easeInOutCubic: t => t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2,
  };

  // ===========================================================================
  // Animation Core - requestAnimationFrame based
  // ===========================================================================
  function animate({ duration = 600, easing = Easing.easeOutCubic, onUpdate, onComplete }) {
    if (prefersReducedMotion()) {
      onUpdate(1);
      onComplete?.();
      return { cancel: () => {} };
    }

    const start = performance.now();
    let cancelled = false;

    function tick(now) {
      if (cancelled) return;
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easing(progress);
      onUpdate(eased);
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        onComplete?.();
      }
    }

    requestAnimationFrame(tick);

    return {
      cancel: () => { cancelled = true; }
    };
  }

  // ===========================================================================
  // Stagger Helper
  // ===========================================================================
  function stagger(items, callback, { delay = 80, maxDelay = 300 } = {}) {
    items.forEach((item, index) => {
      const d = Math.min(index * delay, maxDelay);
      setTimeout(() => callback(item, index), d);
    });
  }

  // ===========================================================================
  // Intersection Observer Factory
  // ===========================================================================
  function createRevealObserver(options = {}) {
    if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
      return {
        observe: el => el.classList.add('in'),
        unobserve: () => {},
        disconnect: () => {}
      };
    }

    const {
      rootMargin = '0px 0px -10% 0px',
      threshold = 0.1,
      onEnter = el => el.classList.add('in'),
      onExit = null
    } = options;

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          onEnter(entry.target);
          io.unobserve(entry.target);
        } else if (onExit) {
          onExit(entry.target);
        }
      });
    }, { rootMargin, threshold });

    return {
      observe: el => io.observe(el),
      unobserve: el => io.unobserve(el),
      disconnect: () => io.disconnect()
    };
  }

  // ===========================================================================
  // Scroll-Driven Animation (CSS scroll-timeline polyfill approach)
  // ===========================================================================
  function setupScrollDrivenAnimation(element, keyframes, options = {}) {
    if (prefersReducedMotion()) return;

    const {
      rootMargin = '0px 0px -20% 0px',
      threshold = 0
    } = options;

    // Use IntersectionObserver to drive CSS custom property
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const ratio = entry.intersectionRatio;
        element.style.setProperty('--scroll-progress', ratio);
      });
    }, { rootMargin, threshold });

    io.observe(element);
    return () => io.disconnect();
  }

  // ===========================================================================
  // Counter Animation
  // ===========================================================================
  function animateCounter(element, { from = 0, to, duration = 1500, easing = Easing.easeOutExpo, decimals = 0, prefix = '', suffix = '' }) {
    if (prefersReducedMotion()) {
      element.textContent = prefix + to.toFixed(decimals) + suffix;
      return;
    }

    const start = performance.now();
    const $el = element;

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easing(progress);
      const current = from + (to - from) * eased;
      $el.textContent = prefix + current.toFixed(decimals) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // ===========================================================================
  // Progress Bar Animation
  // ===========================================================================
  function animateProgressBar(element, targetWidth, { duration = 1000, easing = Easing.easeOutCubic } = {}) {
    if (prefersReducedMotion()) {
      element.style.width = targetWidth;
      return;
    }

    const startWidth = parseFloat(element.style.width) || 0;
    const target = parseFloat(targetWidth);
    const start = performance.now();

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easing(progress);
      const current = startWidth + (target - startWidth) * eased;
      element.style.width = current + '%';
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // ===========================================================================
  // Expose Utilities
  // ===========================================================================
  window.AnimationUtils = {
    prefersReducedMotion,
    Easing,
    animate,
    stagger,
    createRevealObserver,
    setupScrollDrivenAnimation,
    animateCounter,
    animateProgressBar
  };
})();