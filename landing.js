// korat.ai landing — locale toggle (persisted) + sticky-header border + scroll reveal + waitlist submit.
// External so iframe contexts that swallow inline-script errors still execute it.

(function () {
  const root = document.documentElement;

  // Default locale class is already on <html> (lang-en) so the page reads
  // even if this script never runs. Toggle re-applies it.
  function setLang(l) {
    root.classList.toggle('lang-en', l === 'en');
    root.classList.toggle('lang-ru', l === 'ru');
    document.getElementById('lang-en').classList.toggle('on', l === 'en');
    document.getElementById('lang-ru').classList.toggle('on', l === 'ru');
    root.lang = l;
    try { localStorage.setItem('korat.lang', l); } catch (e) {}
  }

  // Locale toggle hidden for now — force English. (Re-enable the restore below with the toggle.)
  setLang('en');
  // try {
  //   var saved = localStorage.getItem('korat.lang');
  //   if (saved === 'en' || saved === 'ru') setLang(saved);
  // } catch (e) {}

  document.getElementById('lang-en').onclick = function () { setLang('en'); };
  document.getElementById('lang-ru').onclick = function () { setLang('ru'); };

  // Header border-on-scroll
  const top = document.getElementById('top');
  window.addEventListener('scroll', function () {
    top.classList.toggle('scrolled', window.scrollY > 8);
  }, { passive: true });

  // Opacity-only reveal on scroll — honours prefers-reduced-motion via CSS.
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // Waitlist submit \u2192 POST to the Korat Cloud endpoint (CORS-allowed for korat.ai).
  const f = document.getElementById('wf');
  const r = document.getElementById('wf-receipt');
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    const email = document.getElementById('wf-email').value.trim();
    if (!email) return;
    const btn = f.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    fetch('https://my.korat.ai/api/waitlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email })
    }).then(function (resp) {
      if (resp.ok) {
        r.classList.add('ok');
        r.innerHTML =
          '\u25cf <span class="en">on the list \u00b7 ' + email + ' \u00b7 we\'ll email once</span>' +
          '<span class="ru">\u0432 \u0441\u043f\u0438\u0441\u043a\u0435 \u00b7 ' + email + ' \u00b7 \u043d\u0430\u043f\u0438\u0448\u0435\u043c \u043e\u0434\u0438\u043d \u0440\u0430\u0437</span>';
      } else if (resp.status === 400) {
        if (btn) btn.disabled = false;
        r.classList.remove('ok');
        r.innerHTML =
          '<span class="en">enter a valid email</span>' +
          '<span class="ru">\u0443\u043a\u0430\u0436\u0438 \u043a\u043e\u0440\u0440\u0435\u043a\u0442\u043d\u044b\u0439 email</span>';
      } else {
        throw new Error('status ' + resp.status);
      }
    }).catch(function () {
      if (btn) btn.disabled = false;
      r.classList.remove('ok');
      r.innerHTML =
        '<span class="en">couldn\'t reach the list \u2014 try again</span>' +
        '<span class="ru">\u043d\u0435 \u0434\u043e\u0442\u044f\u043d\u0443\u043b\u0438\u0441\u044c \u0434\u043e \u0441\u043f\u0438\u0441\u043a\u0430 \u2014 \u043f\u043e\u043f\u0440\u043e\u0431\u0443\u0439 \u0435\u0449\u0451 \u0440\u0430\u0437</span>';
    });
  });
})();
