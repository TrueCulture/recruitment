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

  // The apply bar slides in once the first apply button has scrolled out of view.
  var bar = document.querySelector('.sticky');
  var first = document.querySelector('[data-first-cta]');
  if (bar && first && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      bar.classList.toggle('show', !entries[0].isIntersecting);
    }).observe(first);
  }
})();
