// korat.ai landing — locale toggle (persisted) + sticky-header border + scroll reveal + fake waitlist submit.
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

  // Fake waitlist submit
  const f = document.getElementById('wf');
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    const email = document.getElementById('wf-email').value.trim();
    if (!email) return;
    const r = document.getElementById('wf-receipt');
    r.classList.add('ok');
    r.innerHTML =
      '\u25cf <span class="en">on the list \u00b7 ' + email + ' \u00b7 we\'ll email once</span>' +
      '<span class="ru">\u0432 \u0441\u043f\u0438\u0441\u043a\u0435 \u00b7 ' + email + ' \u00b7 \u043d\u0430\u043f\u0438\u0448\u0435\u043c \u043e\u0434\u0438\u043d \u0440\u0430\u0437</span>';
  });
})();
