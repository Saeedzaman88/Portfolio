/* ============================================================================
   Saeed Zaman - portfolio behaviour
   ----------------------------------------------------------------------------
   Three independent modules. Each one listens on `document` (capture phase)
   instead of binding to individual elements, so the page works the same no
   matter when markup is rendered.

     1. SERVICE REQUEST DIALOG  - the <dialog id="svcDialog"> in index.html
     2. MOBILE NAVIGATION       - the burger button and #siteNav
     3. NETWORK MAP             - line highlighting, station tooltips, keyboard
                                  and touch support
   ========================================================================== */


/* ============================================================================
   1. SERVICE REQUEST DIALOG
   Every "Request this service" link (.svc-cta) opens the dialog with a
   prefilled message, then hands the text to WhatsApp or Gmail.
   ========================================================================== */
(function () {
  'use strict';

  var dlg = null, form, title, msg, err, note, lastTrigger = null, service = '';

  /* Grab the static dialog from index.html and wire its controls. */
  function build() {
    dlg = document.getElementById('svcDialog');
    if (!dlg) { return false; }

    form = dlg.querySelector('#svcForm');
    title = dlg.querySelector('#svcName');
    msg = dlg.querySelector('#svcMsg');
    err = dlg.querySelector('#svcErr');
    note = dlg.querySelector('#svcNote');
    if (!form || !title || !msg || !err || !note) { return false; }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = msg.value.trim();
      if (!text) {
        err.textContent = 'Please write a short message first.';
        err.hidden = false;
        msg.focus();
        return;
      }

      var via = e.submitter ? e.submitter.getAttribute('data-send') : 'wa';
      var url = via === 'gmail'
        ? 'https://mail.google.com/mail/?view=cm' + '&fs=1' +
          '&to=' + encodeURIComponent('engr.saeedzaman88@gmail.com') +
          '&s' + 'u=' + encodeURIComponent('Service Inquiry - ' + service) +
          '&body=' + encodeURIComponent(text)
        : 'https://wa.me/923149960179?text=' + encodeURIComponent(text);

      var win = window.open(url, '_blank');
      if (win) { try { win.opener = null; } catch (e2) {} } else { window.location.href = url; }
      dlg.close();
    });

    dlg.querySelector('#svcCopy').addEventListener('click', function () {
      var text = msg.value.trim();
      if (!text) { msg.focus(); return; }

      function fail() {
        note.textContent = 'Copy blocked by the browser. The text is selected - press Ctrl+C.';
        msg.focus();
        msg.select();
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          note.textContent = 'Copied. Paste it into Gmail, Outlook or WhatsApp.';
        }, fail);
      } else { fail(); }
    });

    dlg.querySelector('#svcClose').addEventListener('click', function () { dlg.close(); });

    /* Return focus to the link that opened the dialog. */
    dlg.addEventListener('close', function () {
      if (lastTrigger) { lastTrigger.focus({ preventScroll: true }); }
    });

    return true;
  }

  function openFor(a) {
    if (!dlg && !build()) { window.location.href = a.href; return; }

    lastTrigger = a;
    service = a.getAttribute('data-svc') || 'this service';
    title.textContent = service;
    msg.value = 'Hi Saeed, I need help with ' + service + '.';
    err.hidden = true;
    note.textContent = '';

    if (typeof dlg.showModal !== 'function') { window.location.href = a.href; return; }
    dlg.showModal();
    msg.focus();
    msg.setSelectionRange(msg.value.length, msg.value.length);
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    while (t && t !== document && !(t.tagName === 'A' && t.classList.contains('svc-cta'))) {
      t = t.parentNode;
    }
    if (!t || t === document) { return; }
    e.preventDefault();
    openFor(t);
  }, true);
})();


/* ============================================================================
   2. MOBILE NAVIGATION
   The burger toggles #siteNav below 720px. Escape closes it; tapping outside
   or choosing a link also closes it.
   ========================================================================== */
(function () {
  'use strict';

  function nav() { return document.getElementById('siteNav'); }
  function btn() { return document.getElementById('navBtn'); }
  function isOpen() { var n = nav(); return !!n && n.classList.contains('is-open'); }

  function set(open) {
    var n = nav(), b = btn();
    if (!n || !b) { return; }
    n.classList.toggle('is-open', open);
    b.setAttribute('aria-expanded', open ? 'true' : 'false');
    b.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) { return; }
    if (t.closest('#navBtn')) { e.preventDefault(); set(!isOpen()); return; }
    if (!isOpen()) { return; }
    var n = nav();
    if (n && !n.contains(t)) { set(false); }
    else if (n && n.contains(t) && t.closest('a')) { set(false); }
  }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !isOpen()) { return; }
    set(false);
    var b = btn();
    if (b) { b.focus(); }
  });

  /* Close the menu if the window grows past the mobile breakpoint. */
  var mq = window.matchMedia('(max-width:720px)');
  function wide() { if (!mq.matches && isOpen()) { set(false); } }
  if (mq.addEventListener) { mq.addEventListener('change', wide); }
  else if (mq.addListener) { mq.addListener(wide); }
})();


/* ============================================================================
   3. NETWORK MAP
   Hovering or focusing a legend key dims the other lines. Hovering, focusing
   or tapping a station shows the tooltip built from its data-title,
   data-role and data-year attributes, and activates its data-link.
   ========================================================================== */
(function () {
  'use strict';

  var root = null, mapEl = null, tipEl = null;
  var tipTitle = null, tipRole = null, tipYear = null;
  var hot = null, tapEl = null, tapAt = 0, acted = false;
  var hoverLine = null, pinned = null, pinTimer = null;

  function scope() { return document.getElementById('network'); }

  /* Cache the map parts, refreshing them if the section was re-rendered. */
  function parts() {
    var s = scope();
    if (!s) { return false; }
    if (root !== s) {
      root = s;
      mapEl = s.querySelector('.nw-map');
      tipEl = s.querySelector('.nw-tip');
      tipTitle = s.querySelector('.nw-tip-t');
      tipRole = s.querySelector('.nw-tip-r');
      tipYear = s.querySelector('.nw-tip-y');
    }
    return !!(mapEl && tipEl && tipTitle && tipRole && tipYear);
  }

  function closest(t, sel) {
    if (!t || !t.closest) { return null; }
    return t.closest(sel);
  }

  function keyOf(el) {
    return ((el && el.getAttribute('data-line')) || '').split(/\s+/);
  }

  /* Dim every element that does not belong to the active line. */
  function paint(line) {
    if (!parts() || line === hot) { return; }
    hot = line;
    var nodes = root.querySelectorAll('.nw-map [data-line]');
    var keys = root.querySelectorAll('.nw-key');
    var i, n, hit, nested;
    for (i = 0; i < nodes.length; i++) {
      n = nodes[i];
      nested = !!(n.parentNode && n.parentNode.closest && n.parentNode.closest('[data-line]'));
      if (nested) {
        n.classList.remove('nw-dim');
        n.classList.remove('nw-hot');
        continue;
      }
      hit = !!line && keyOf(n).indexOf(line) > -1;
      n.classList.toggle('nw-dim', !!line && !hit);
      n.classList.toggle('nw-hot', !!line && hit);
    }
    for (i = 0; i < keys.length; i++) {
      n = keys[i];
      n.classList.toggle('is-on', !!line && keyOf(n).indexOf(line) > -1);
    }
  }

  function apply() { paint(hoverLine || pinned); }

  /* A clicked legend key stays highlighted for a moment. */
  function pin(line) {
    pinned = line;
    apply();
    if (pinTimer) { clearTimeout(pinTimer); }
    pinTimer = setTimeout(function () {
      pinned = null;
      apply();
    }, 3200);
  }

  function place(x, y) {
    var r = mapEl.getBoundingClientRect();
    var w = tipEl.offsetWidth || 200;
    var px = x - r.left - mapEl.clientLeft;
    var py = y - r.top - mapEl.clientTop;
    var minX = w / 2 + 8, maxX = r.width - w / 2 - 8;
    if (maxX < minX) { minX = maxX = r.width / 2; }
    px = Math.max(minX, Math.min(maxX, px));
    tipEl.classList.toggle('is-below', py < 110);
    tipEl.style.left = Math.round(px) + 'px';
    tipEl.style.top = Math.round(py) + 'px';
  }

  function show(el, x, y) {
    if (!parts()) { return; }
    tipTitle.textContent = el.getAttribute('data-title') || '';
    tipRole.textContent = el.getAttribute('data-role') || '';
    tipYear.textContent = el.getAttribute('data-year') || '';
    tipEl.classList.add('is-on');
    tipEl.setAttribute('aria-hidden', 'false');
    place(x, y);
  }

  function hide() {
    if (!parts()) { return; }
    tipEl.classList.remove('is-on');
    tipEl.setAttribute('aria-hidden', 'true');
    tipEl.style.left = '0px';
    tipEl.style.top = '0px';
  }

  function isOn() { return !!(tipEl && tipEl.classList.contains('is-on')); }

  /* Follow a station's data-link, or scroll to a section. */
  function go(el) {
    var link = el.getAttribute('data-link');
    if (!link) { return; }
    hide();

    if (link.charAt(0) === '#') {
      var target = document.querySelector(link);
      if (target) {
        var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
        return;
      }
    }

    var w = window.open(link, '_blank');
    if (w) { w.opener = null; }
  }

  /* --- pointer ---------------------------------------------------------- */

  document.addEventListener('pointerover', function (e) {
    var dot = closest(e.target, '.nw-dot');
    if (dot) { show(dot, e.clientX, e.clientY); }
    var key = closest(e.target, '.nw-key');
    if (key) { hoverLine = key.getAttribute('data-line'); apply(); }
  }, true);

  document.addEventListener('pointermove', function (e) {
    if (!isOn()) { return; }
    if (!closest(e.target, '.nw-dot')) { hide(); return; }
    place(e.clientX, e.clientY);
  }, true);

  document.addEventListener('pointerout', function (e) {
    if (e.pointerType === 'touch') { return; }
    var dot = closest(e.target, '.nw-dot');
    if (dot && !(e.relatedTarget && dot.contains(e.relatedTarget))) { hide(); }
    var key = closest(e.target, '.nw-key');
    if (key && !(e.relatedTarget && key.contains(e.relatedTarget))) { hoverLine = null; apply(); }
  }, true);

  /* First tap shows the tooltip, second tap follows the link. */
  document.addEventListener('pointerup', function (e) {
    if (e.pointerType !== 'touch') { return; }
    var dot = closest(e.target, '.nw-dot');
    if (!dot) { tapEl = null; hide(); return; }
    var now = Date.now();
    acted = true;
    setTimeout(function () { acted = false; }, 700);
    if (tapEl === dot && now - tapAt < 5000) {
      tapEl = null;
      go(dot);
      return;
    }
    tapEl = dot;
    tapAt = now;
    show(dot, e.clientX, e.clientY);
  }, true);

  /* --- keyboard --------------------------------------------------------- */

  document.addEventListener('focusin', function (e) {
    var dot = closest(e.target, '.nw-dot');
    if (dot) {
      var r = dot.getBoundingClientRect();
      show(dot, r.left + r.width / 2, r.top + r.height / 2);
    }
    var key = closest(e.target, '.nw-key');
    if (key) { hoverLine = key.getAttribute('data-line'); apply(); }
    var name = closest(e.target, '.vr-name');
    if (name) { hide(); }
  }, true);

  document.addEventListener('focusout', function (e) {
    if (closest(e.target, '.nw-dot')) { hide(); }
    if (closest(e.target, '.nw-key')) { hoverLine = null; apply(); }
  }, true);

  /* --- click (legend key scrolls to its line, station follows its link) -- */

  document.addEventListener('click', function (e) {
    var key = closest(e.target, '.nw-key');
    if (key) {
      e.preventDefault();
      if (!parts()) { return; }
      var line = key.getAttribute('data-line');
      var mobile = root.querySelector('.network-map--mobile');
      var isMobile = !!mobile && window.getComputedStyle(mobile).display !== 'none';
      var target = root.querySelector(isMobile ? '.vr-line[data-nw-line="' + line + '"]'
                                              : '.nw-line[data-nw-line="' + line + '"]');
              if (target) {
          var r = target.getBoundingClientRect();
          var offScreen = isMobile || r.top < 72 || r.bottom > window.innerHeight - 8;
          if (offScreen) {
            var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: isMobile ? 'start' : 'center' });
          }
        }
      pin(line);
      return;
    }

    var dot = closest(e.target, '.nw-dot');
    if (!dot) { return; }
    e.preventDefault();
    if (acted) { acted = false; return; }
    go(dot);
  }, true);

  document.addEventListener('keydown', function (e) {
    var dot = closest(e.target, '.nw-dot');
    if (!dot) { return; }
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') { return; }
    e.preventDefault();
    go(dot);
  }, true);

  window.addEventListener('scroll', function () {
    if (tapEl) { tapEl = null; hide(); }
  }, true);

  window.addEventListener('resize', function () {
    if (isOn()) { hide(); }
  }, true);
})();


/* ============================================================================
   4. MOTION
   Cards and rows fade up as they enter the viewport, and the five map lines
   draw themselves once on first paint. Nothing runs when the visitor asks for
   reduced motion, and the reveal classes are removed after use so hover
   effects stay clean.
   ========================================================================== */
(function () {
  'use strict';

  if (!('IntersectionObserver' in window)) { return; }
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }

  var sel = '.cs-i, .pj, .sys-i, .tl-row, .sv2-i, .g > .cd, .g2 > .cd';
  var nodes = document.querySelectorAll(sel);
  if (!nodes.length) { return; }

  var io = new IntersectionObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      if (!e.isIntersecting) { continue; }
      var el = e.target;
      io.unobserve(el);
      el.classList.add('in');
      setTimeout(function (node) {
        return function () {
          node.classList.remove('rv', 'in');
          node.style.transitionDelay = '';
          node.style.willChange = '';
        };
      }(el), 1200);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  for (var i = 0; i < nodes.length; i++) {
    var el = nodes[i];
    el.classList.add('rv');
    var group = el.parentNode ? el.parentNode.children : null;
    var index = group ? Array.prototype.indexOf.call(group, el) : 0;
    if (index > 0) { el.style.transitionDelay = Math.min(index * 70, 280) + 'ms'; }
    io.observe(el);
  }
})();


/* ============================================================================
   5. IN-PAGE LINKS
   Menu and footer links scroll to their section without writing the section
   name into the URL. A shared or reloaded page then always opens at the hero.
   ========================================================================== */
(function () {
  'use strict';

  function calm() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function closeMenu() {
    var n = document.getElementById('siteNav'), b = document.getElementById('navBtn');
    if (!n || !n.classList.contains('is-open') || !b) { return; }
    n.classList.remove('is-open');
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-label', 'Open navigation menu');
  }

  document.addEventListener('click', function (e) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { return; }
    var t = e.target;
    if (!t || !t.closest) { return; }
    var a = t.closest('a[href^="#"]');
    if (!a) { return; }
    var href = a.getAttribute('href');
    if (!href || href === '#') { return; }

    var target = document.getElementById(href.slice(1));
    if (!target) { return; }

    e.preventDefault();
    closeMenu();
    target.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' });
  }, false);

  /* A reload must open at the top, not at the last scroll position. */
  if (window.history && 'scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }
  if (!window.location.hash) {
    window.scrollTo(0, 0);
  }
})();
