(function () {
  'use strict';

  var EMAIL = 'aum@aumvasava.me';
  var html = document.documentElement;
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    html.setAttribute('data-theme', theme);
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'light' ? '#FAFAFA' : '#0F1011');
    }
  }

  var themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
      try {
        localStorage.setItem('theme', next);
      } catch (e) {}
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        return legacyCopy(text);
      });
    }
    return legacyCopy(text);
  }

  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try {
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) resolve();
        else reject(new Error('copy_failed'));
      } catch (err) {
        document.body.removeChild(ta);
        reject(err);
      }
    });
  }

  document.querySelectorAll('[data-copy-email]').forEach(function (btn) {
    var label = btn.querySelector('.copy-label') || btn;
    var original = label.textContent;
    var timer;
    btn.addEventListener('click', function () {
      copyText(EMAIL).then(function () {
        btn.setAttribute('data-copied', 'true');
        label.textContent = 'Copied';
        clearTimeout(timer);
        timer = setTimeout(function () {
          btn.removeAttribute('data-copied');
          label.textContent = original;
        }, 1800);
      }).catch(function () {});
    });
  });

  /* Subtle radial Electric Blue spotlight for fine desktop pointers */
  if (window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.spotlight-card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
        card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
      });
    });
  }

  /* Scroll-spy via IntersectionObserver */
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.desktop-nav a[href^="#"], .mobile-bottom-nav a[href^="#"]')
  );
  var sections = ['simulator', 'proof', 'packages', 'process', 'faq']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  function setCurrent(id) {
    navLinks.forEach(function (link) {
      if (link.getAttribute('href') === '#' + id) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if ('IntersectionObserver' in window && sections.length) {
    var observer = new IntersectionObserver(function (entries) {
      var visible = entries
        .filter(function (entry) { return entry.isIntersecting; })
        .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; });
      if (visible[0]) setCurrent(visible[0].target.id);
    }, { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] });

    sections.forEach(function (sec) { observer.observe(sec); });
  }

  /* Consent Mode v2 & Checkout Pixel Simulator */
  var STATES = {
    deny: {
      gcs: 'G100',
      gcd: '13p3p3p3p5l1',
      gcdLabel: 'Illustrative restricted-state format (G100). Verified Dec 22, 2026 sandbox capture: gcs=G111, gcd=13t3t3t3t5l1.',
      http: '204 (cookieless ping)',
      tone: 'tone-warn',
      signals: {
        ad_storage: 'denied',
        analytics_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      }
    },
    analytics: {
      gcs: 'G101',
      gcd: '13p3t3p3p5l1',
      gcdLabel: 'Illustrative partial-consent format (G101). Verified Dec 22, 2026 sandbox capture: gcs=G111, gcd=13t3t3t3t5l1.',
      http: '204 No Content',
      tone: 'tone-pass',
      signals: {
        ad_storage: 'denied',
        analytics_storage: 'granted',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      }
    },
    accept: {
      gcs: 'G111',
      gcd: '13t3t3t3t5l1',
      gcdLabel: 'Verified format from Dec 22, 2026 sandbox build (gcs=G111, gcd=13t3t3t3t5l1).',
      http: '204 No Content',
      tone: 'tone-pass',
      signals: {
        ad_storage: 'granted',
        analytics_storage: 'granted',
        ad_user_data: 'granted',
        ad_personalization: 'granted'
      }
    }
  };

  var currentConsent = 'accept';
  var testOrders = 0;
  var simGcs = document.getElementById('sim-gcs');
  var simGcd = document.getElementById('sim-gcd');
  var simHttp = document.getElementById('sim-http');
  var simModeTag = document.getElementById('sim-mode-tag');
  var simNote = document.getElementById('sim-gcd-note');
  var simCount = document.getElementById('sim-count');
  var eventLog = document.getElementById('event-log');

  function renderConsent(key) {
    var cfg = STATES[key];
    if (!cfg) return;
    currentConsent = key;

    document.querySelectorAll('[data-consent]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-consent') === key ? 'true' : 'false');
    });

    if (simGcs) {
      simGcs.textContent = cfg.gcs;
      simGcs.className = 'mono param-value ' + cfg.tone;
    }
    if (simGcd) simGcd.textContent = cfg.gcd;
    if (simHttp) {
      simHttp.textContent = cfg.http;
      simHttp.className = 'mono param-value ' + cfg.tone;
    }
    if (simModeTag) simModeTag.textContent = 'gcs=' + cfg.gcs;
    if (simNote) simNote.textContent = cfg.gcdLabel;

    Object.keys(cfg.signals).forEach(function (name) {
      var el = document.querySelector('[data-signal="' + name + '"]');
      if (!el) return;
      var val = cfg.signals[name];
      el.textContent = val;
      el.className = 'mono signal-val ' + (val === 'granted' ? 'is-granted' : 'is-denied');
    });
  }

  document.querySelectorAll('[data-consent]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      renderConsent(btn.getAttribute('data-consent'));
    });
  });

  var simBtn = document.getElementById('simulate-purchase');
  if (simBtn && eventLog) {
    simBtn.addEventListener('click', function () {
      testOrders += 1;
      var cfg = STATES[currentConsent];
      var placeholder = eventLog.querySelector('.log-row--muted');
      if (placeholder) placeholder.remove();

      var now = new Date();
      var stamp = now.toTimeString().slice(0, 8);
      var suffix = Math.random().toString(36).slice(2, 8);
      var eventId = 'sh_' + Date.now().toString(36).slice(-5) + '_' + suffix;
      var value = (92 + (testOrders % 4) * 34).toFixed(2);

      var row = document.createElement('div');
      row.className = 'log-row';
      row.innerHTML =
        '<span class="mono log-time">' + stamp + '</span>' +
        '<span class="mono log-body">checkout_completed | ' +
        '<span class="' + cfg.tone + '">204 No Content</span> | ' +
        'event_id: ' + eventId + ' | currency: USD | value: ' + value +
        ' | gcs=' + cfg.gcs + '</span>';

      eventLog.insertBefore(row, eventLog.firstChild);
      while (eventLog.children.length > 6) {
        eventLog.removeChild(eventLog.lastChild);
      }

      if (simCount) {
        simCount.textContent = testOrders + (testOrders === 1 ? ' test order sent' : ' test orders sent');
      }
    });
  }

  /* Before / After Inspector switcher */
  var proofTabs = document.querySelectorAll('[data-proof-tab]');
  var panelBefore = document.getElementById('panel-before');
  var panelAfter = document.getElementById('panel-after');

  proofTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var target = tab.getAttribute('data-proof-tab');
      proofTabs.forEach(function (t) {
        t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
      });
      if (panelBefore && panelAfter) {
        panelBefore.hidden = target !== 'before';
        panelAfter.hidden = target !== 'after';
      }
    });
  });

  /* Hidden Agency Wholesale Mode (?mode=agency) */
  var modeIndicator = document.getElementById('mode-indicator');
  var pkgSub = document.getElementById('packages-sub');
  var pkg1Price = document.getElementById('pkg1-price');
  var pkg1Terms = document.getElementById('pkg1-terms');
  var pkg2Price = document.getElementById('pkg2-price');
  var pkg2Terms = document.getElementById('pkg2-terms');
  var modeToggleBtn = document.getElementById('mode-toggle-btn');
  var agencyOnlyItems = document.querySelectorAll('.agency-only');
  var isAgency = false;

  function applyMode(agency, updateUrl) {
    isAgency = agency;
    if (modeIndicator) modeIndicator.hidden = !agency;
    agencyOnlyItems.forEach(function (el) { el.hidden = !agency; });

    if (agency) {
      if (pkgSub) pkgSub.textContent = 'Flat wholesale execution for 2-15 person paid-media agencies. White-label delivery under your brand.';
      if (pkg1Price) pkg1Price.textContent = '$650';
      if (pkg1Terms) pkg1Terms.textContent = 'Flat wholesale | 4-5 business days | White-label handover';
      if (pkg2Price) pkg2Price.textContent = '$550';
      if (pkg2Terms) pkg2Terms.textContent = 'Flat wholesale | 3-5 business days | White-label staging cleanup';
      if (modeToggleBtn) modeToggleBtn.textContent = 'Viewing agency partner rates. Switch to direct brand pricing';
    } else {
      if (pkgSub) pkgSub.textContent = 'Scoped upfront by store complexity and ad channel count. Pay once, own 100% of the code.';
      if (pkg1Price) pkg1Price.textContent = '$950-$1,800';
      if (pkg1Terms) pkg1Terms.textContent = 'Fixed price scoped by channel count | 4-5 business days';
      if (pkg2Price) pkg2Price.textContent = '$750-$1,200';
      if (pkg2Terms) pkg2Terms.textContent = 'Fixed price | 3-5 business days';
      if (modeToggleBtn) modeToggleBtn.textContent = 'Running a paid-media agency? View white-label partner rates';
    }

    if (updateUrl && window.history && window.history.replaceState) {
      var url = new URL(window.location.href);
      if (agency) url.searchParams.set('mode', 'agency');
      else url.searchParams.delete('mode');
      window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    }
  }

  try {
    var params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'agency') applyMode(true, false);
  } catch (e) {}

  if (modeToggleBtn) {
    modeToggleBtn.addEventListener('click', function () {
      applyMode(!isAgency, true);
    });
  }

  /* Native Audit <dialog> Drawer */
  var dialog = document.getElementById('audit-dialog');
  var dialogClose = document.getElementById('dialog-close');
  var urlInput = document.getElementById('audit-url');
  var pkgSelect = document.getElementById('audit-package');
  var noteInput = document.getElementById('audit-note');
  var mailtoLink = document.getElementById('mailto-submit');
  var copyDraftBtn = document.getElementById('copy-email-draft');
  var feedback = document.getElementById('dialog-feedback');

  function buildEmailDraft() {
    var store = (urlInput && urlInput.value.trim()) || '[your store URL]';
    var pkg = (pkgSelect && pkgSelect.value) || 'Not sure - audit first';
    var note = (noteInput && noteInput.value.trim()) || '';
    var subject = (isAgency ? '[Agency Partner] ' : '') + 'Shopify Tracking Audit: ' + pkg;
    var lines = [
      'Hi Aum,',
      '',
      'Please send a 5-minute tracking audit for: ' + store,
      'Package interest: ' + pkg
    ];
    if (isAgency) lines.push('Inquiry type: White-label agency partner');
    if (note) {
      lines.push('');
      lines.push('Notes: ' + note);
    }
    var body = lines.join('\n');
    return { subject: subject, body: body };
  }

  function syncMailto() {
    if (!mailtoLink) return;
    var draft = buildEmailDraft();
    var href = 'mailto:' + EMAIL +
      '?subject=' + encodeURIComponent(draft.subject) +
      '&body=' + encodeURIComponent(draft.body);
    if (href.length > 1800) {
      href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(draft.subject);
    }
    mailtoLink.setAttribute('href', href);
  }

  [urlInput, pkgSelect, noteInput].forEach(function (field) {
    if (field) field.addEventListener('input', syncMailto);
    if (field) field.addEventListener('change', syncMailto);
  });

  document.querySelectorAll('[data-open-audit]').forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var preselect = trigger.getAttribute('data-package');
      if (preselect && pkgSelect) pkgSelect.value = preselect;
      if (feedback) feedback.textContent = '';
      syncMailto();
      if (dialog && typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else if (mailtoLink) {
        window.location.href = mailtoLink.getAttribute('href');
      }
    });
  });

  if (dialogClose && dialog) {
    dialogClose.addEventListener('click', function () { dialog.close(); });
  }

  if (dialog) {
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) dialog.close();
    });
  }

  if (copyDraftBtn) {
    copyDraftBtn.addEventListener('click', function () {
      var draft = buildEmailDraft();
      var full = 'To: ' + EMAIL + '\nSubject: ' + draft.subject + '\n\n' + draft.body;
      copyText(full).then(function () {
        if (feedback) feedback.textContent = 'Email draft copied to clipboard.';
      }).catch(function () {
        if (feedback) feedback.textContent = 'Copy blocked. Use Open in Email App above.';
      });
    });
  }

  syncMailto();
})();
