/* ============================================================================
   Main Animation Controller - sets up the visual effects.
   Only effects that keep the page content unchanged are kept here:
   hero glow, map line draw on scroll, button ripple, magnetic buttons,
   card lift, link underline, nav scroll spy and soft background shapes.
   Card reveal is handled in script.js by the MOTION module.
   ============================================================================ */

(function () {
  'use strict';

  var U = window.AnimationUtils || {};
  var prefersReducedMotion = U.prefersReducedMotion || function () { return false; };

  // ===========================================================================
  // 1. HERO AMBIENCE
  // ===========================================================================
  function initHeroEffects() {
    var hero = document.querySelector('.hero');
    if (!hero || hero.querySelector('.hero-bg')) { return; }

    var bg = document.createElement('div');
    bg.className = 'hero-bg';
    bg.setAttribute('aria-hidden', 'true');
    bg.innerHTML =
      '<div class="hero-blob hero-blob-1"></div>' +
      '<div class="hero-blob hero-blob-2"></div>' +
      '<div class="hero-blob hero-blob-3"></div>' +
      '<div class="hero-grid"></div>';
    hero.insertBefore(bg, hero.firstChild);

    if (prefersReducedMotion()) { bg.style.display = 'none'; }
  }

  // ===========================================================================
  // 2. NETWORK MAP: lines draw when the map comes into view
  // ===========================================================================
  function initNetworkMapEffects() {
    var mapEl = document.querySelector('.nw-map');
    if (!mapEl) { return; }

    var tracks = mapEl.querySelectorAll('.nw-desk .nw-track');
    if (!tracks.length) { return; }

    for (var i = 0; i < tracks.length; i++) {
      var len = 820;
      try { len = tracks[i].getTotalLength(); } catch (e) {}
      tracks[i].style.setProperty('--track-length', len);
      tracks[i].classList.add('draw');
    }

    function drawAll() {
      for (var j = 0; j < tracks.length; j++) {
        (function (track, delay) {
          setTimeout(function () { track.classList.add('drawn'); }, delay);
        }(tracks[j], j * 180));
      }
    }

    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      drawAll();
      return;
    }

    var section = document.getElementById('network');
    if (!section) { drawAll(); return; }

    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) { return; }
      io.disconnect();
      drawAll();
    }, { rootMargin: '0px 0px -15% 0px', threshold: 0 });

    io.observe(section);
  }

  // ===========================================================================
  // 3. MICRO-INTERACTIONS
  // ===========================================================================
  function initMicroInteractions() {
    // Button ripple
    document.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.btn') : null;
      if (!btn || prefersReducedMotion()) { return; }

      var ripple = document.createElement('span');
      ripple.className = 'btn-ripple';
      var rect = btn.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height);
      ripple.style.width = size + 'px';
      ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      btn.appendChild(ripple);
      setTimeout(function () { ripple.remove(); }, 600);
    });

    // Magnetic buttons
    var magnetic = document.querySelectorAll('.btn, .sv2-go, .nw-key');
    for (var i = 0; i < magnetic.length; i++) {
      (function (btn) {
        btn.classList.add('magnetic');
        btn.addEventListener('mousemove', function (e) {
          if (prefersReducedMotion()) { return; }
          var rect = btn.getBoundingClientRect();
          var x = e.clientX - rect.left - rect.width / 2;
          var y = e.clientY - rect.top - rect.height / 2;
          btn.style.transform = 'translate(' + (x * 0.12) + 'px,' + (y * 0.12) + 'px)';
        });
        btn.addEventListener('mouseleave', function () {
          btn.style.transform = '';
        });
      }(magnetic[i]));
    }

    // Card lift
    var cards = document.querySelectorAll('.cd, .pj, .sys-i');
    for (var k = 0; k < cards.length; k++) { cards[k].classList.add('card-lift'); }

    // Link underline
    var links = document.querySelectorAll('.hi nav a, .nw-line-link, .sv2-go');
    for (var m = 0; m < links.length; m++) { links[m].classList.add('link-underline'); }

    initScrollSpy();
  }

  function initScrollSpy() {
    if (!('IntersectionObserver' in window)) { return; }

    var sections = document.querySelectorAll('main section[id]');
    var navLinks = document.querySelectorAll('.hi nav a[href^="#"]');
    if (!sections.length || !navLinks.length) { return; }

    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (!entries[i].isIntersecting) { continue; }
        var id = '#' + entries[i].target.id;
        for (var j = 0; j < navLinks.length; j++) {
          navLinks[j].classList.toggle('active', navLinks[j].getAttribute('href') === id);
        }
      }
    }, { rootMargin: '-20% 0px -60% 0px', threshold: 0.1 });

    for (var i = 0; i < sections.length; i++) { io.observe(sections[i]); }
  }

  // ===========================================================================
  // INIT
  // ===========================================================================
  function init() {
    initHeroEffects();
    initNetworkMapEffects();
    initMicroInteractions();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
