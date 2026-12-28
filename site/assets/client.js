// Runs on every vacancy page: anonymous funnel events and the apply bar on phones.
(function () {
  var page = window.__tcw || {};

  function send(event, meta) {
    if (page.preview || !page.track) return;
    try {
      var body = JSON.stringify({ e: event, l: page.l || null, r: page.r || null, v: page.v || null, m: meta || null });
      if (navigator.sendBeacon) navigator.sendBeacon('/werk/t', new Blob([body], { type: 'text/plain' }));
      else fetch('/werk/t', { method: 'POST', body: body, keepalive: true });
    } catch (_) {
      /* Measuring is optional. */
    }
  }

  send('view');

  var half = false;
  addEventListener(
    'scroll',
    function () {
      if (half) return;
      var doc = document.documentElement;
      if ((doc.scrollTop + innerHeight) / doc.scrollHeight >= 0.5) {
        half = true;
        send('scroll50');
      }
    },
    { passive: true }
  );

  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('[data-t]');
    if (link) send(link.getAttribute('data-t'), { pos: link.getAttribute('data-pos') });
  });

  var questions = document.querySelectorAll('details[data-q]');
  for (var i = 0; i < questions.length; i++) {
    questions[i].addEventListener('toggle', function () {
      if (this.open) send('faq_open', { q: this.getAttribute('data-q') });
    });
  }

  // The form on the page itself. The buttons stay links to the form on the company website: a browser without <dialog>, or
  // a visitor who opens the link in a new tab, goes there.
  var dialog = document.getElementById('aanmelden');
  if (dialog && dialog.showModal && window.fetch) {
    var form = dialog.querySelector('form');
    var sent = dialog.querySelector('.sent');
    var failed = dialog.querySelector('.failed');
    var submit = form.querySelector('[type=submit]');
    var label = submit.textContent;
    var opened = null;
    var fresh = 0;

    // Also opens the form again for who closed it while it was sending: the outcome must be seen.
    var show = function (part) {
      if (!dialog.open) dialog.showModal();
      clearTimeout(fresh);
      fresh = setTimeout(function () {
        fresh = 0;
      }, 500);
      form.hidden = part !== form;
      sent.hidden = part !== sent;
      failed.hidden = part !== failed;
      if (part !== form) part.focus();
      dialog.scrollTop = 0;
    };
    var mark = function (errors) {
      var first = null;
      ['naam', 'nummer', 'plaats'].forEach(function (name) {
        var input = form.elements[name];
        input.setAttribute('aria-invalid', errors[name] ? 'true' : 'false');
        document.getElementById('e-' + name).textContent = errors[name] || '';
        if (errors[name] && !first) first = input;
      });
      if (first) first.focus();
    };
    var chat = function (link, text) {
      link.href = link.href.split('?')[0] + '?text=' + encodeURIComponent(text);
    };
    var fail = function (data) {
      var app = failed.querySelector('[data-hello]');
      var lines = [app.getAttribute('data-hello'), 'Mijn naam is ' + data.naam + ' en mijn nummer is ' + data.nummer + '.'];
      if (data.plaats) lines.push('Ik woon in ' + data.plaats + '.');
      if (data.dagen) lines.push('Dagen per week: ' + data.dagen.toLowerCase() + '.');
      chat(app, lines.join(' '));
      show(failed);
    };

    var links = document.querySelectorAll('a[data-t="cta_click"]');
    for (var a = 0; a < links.length; a++) links[a].setAttribute('aria-haspopup', 'dialog');
    document.addEventListener('click', function (event) {
      var link = event.target.closest && event.target.closest('a[data-t="cta_click"]');
      if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (!sent.hidden) form.reset();
      opened = link;
      show(form);
    });
    // What has just come into view is not what the finger was aimed at: a link or a choice in the form that opened, the dark
    // part beside it, or "Sluiten" where "Verstuur" was, also when the answer took a while. It all works after half a second.
    document.addEventListener('click', function (event) {
      if (!fresh || !event.detail || !event.target.closest || !event.target.closest('.apply')) return;
      event.preventDefault();
      event.stopPropagation();
    }, true);

    // A click beside the form closes it, when it is one click that also began there: not the second half of a double click
    // on the button that opened it, and not letting go of the mouse there after selecting what is in a field.
    var pressed = null;
    dialog.addEventListener('mousedown', function (event) {
      pressed = event.target;
    });
    dialog.addEventListener('click', function (event) {
      var target = event.target;
      var beside = target === dialog && pressed === dialog && event.detail < 2;
      if (beside || (target.closest && target.closest('.close, [data-close]'))) dialog.close();
      else if (target.closest && target.closest('[data-again]')) {
        show(form);
        form.elements.nummer.focus();
      }
    });
    dialog.addEventListener('close', function () {
      if (opened) opened.focus({ preventScroll: true });
    });

    // Who is correcting a field is no longer wrong.
    form.addEventListener('input', function (event) {
      var message = document.getElementById('e-' + event.target.name);
      if (!message) return;
      message.textContent = '';
      event.target.setAttribute('aria-invalid', 'false');
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (submit.disabled) return;
      var data = { l: page.l, v: page.v, o: page.o };
      ['naam', 'nummer', 'plaats', 'tc_extra'].forEach(function (name) {
        data[name] = form.elements[name].value.trim();
      });
      var days = form.querySelector('[name=dagen]:checked');
      data.dagen = days ? days.value : '';
      submit.disabled = true;
      submit.textContent = submit.getAttribute('data-busy');
      mark({});
      // No answer after a while counts as "not sent": better a message too many than someone nobody calls.
      var stop = new AbortController();
      var late = setTimeout(function () {
        late = null;
        stop.abort();
        fail(data);
      }, 15000);
      fetch('/werk/aanmelden', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data), signal: stop.signal })
        .then(function (response) {
          return response.json().then(function (answer) {
            if (!late) return;
            if (response.status === 422) return mark(answer.fouten || {});
            if (!answer.ok) return fail(data);
            sent.querySelector('[data-name]').textContent = ', ' + data.naam.split(' ')[0];
            sent.querySelector('[data-number]').textContent = ', op ' + answer.nummer.replace(' ', '\u00a0');
            var after = sent.querySelector('[data-after]');
            chat(after, after.getAttribute('data-after').split('{naam}').join(data.naam));
            show(sent);
          });
        })
        .catch(function () {
          if (late) fail(data);
        })
        .then(function () {
          clearTimeout(late);
          submit.disabled = false;
          submit.textContent = label;
        });
    });
  }

  // The bar with the contact buttons is there whenever no other contact button is in view.
  var bar = document.querySelector('.sticky');
  var buttons = document.querySelectorAll('main .btn[data-t], header .btn[data-t]');
  if (bar && buttons.length && 'IntersectionObserver' in window) {
    var inView = 0;
    var watcher = new IntersectionObserver(function (entries) {
      for (var n = 0; n < entries.length; n++) {
        var button = entries[n].target;
        if (entries[n].isIntersecting && !button.tcwInView) inView++;
        if (!entries[n].isIntersecting && button.tcwInView) inView--;
        button.tcwInView = entries[n].isIntersecting;
      }
      bar.classList.toggle('show', inView === 0);
    });
    for (var b = 0; b < buttons.length; b++) if (!bar.contains(buttons[b])) watcher.observe(buttons[b]);
  }
})();
