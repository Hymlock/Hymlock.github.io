/* Public portfolio counts through GoatCounter's documented pixel/counter endpoints.
   No visitor identifier is written in the browser; only an opt-out preference. */
(() => {
  'use strict';
  const base = 'https://hymlockgroves.goatcounter.com';
  const paths = {visits: '/portfolio-visits', views: '/portfolio-pageviews'};
  const status = document.querySelector('[data-portfolio-status]');
  if (!status || location.hostname !== 'hymlock.github.io' || window.top !== window) return;
  let excluded = true;
  function readPreference() {
  try {
    if (location.hash === '#exclude-my-visits') {
      localStorage.setItem('skipgc', 't');
      history.replaceState(null, '', location.pathname + location.search);
    } else if (location.hash === '#include-my-visits') {
      localStorage.removeItem('skipgc');
      history.replaceState(null, '', location.pathname + location.search);
    }
    excluded = localStorage.getItem('skipgc') === 't';
  } catch (_) { excluded = true; /* If the preference cannot be read, do not count. */ }
  status.textContent = excluded ? 'This browser is excluded from counting.' : 'Estimated visits; totals update periodically.';
  }
  readPreference();
  window.addEventListener('hashchange', () => { readPreference(); ready(); });
  function send(path, raw) {
    const url = new URL(base + '/count');
    url.searchParams.set('p', path);
    url.searchParams.set('t', raw ? 'Portfolio page views' : 'Portfolio visits (8-hour sessions)');
    // The official GoatCounter count.js sends ns=true for its no_session option.
    if (raw) url.searchParams.set('ns', 'true');
    url.searchParams.set('rnd', Math.random().toString(36).slice(2));
    const pixel = new Image();
    pixel.referrerPolicy = 'no-referrer';
    pixel.src = url.href;
  }
  async function display(name, path) {
    const element = document.querySelector('[data-portfolio-' + name + ']');
    try {
      const response = await fetch(base + '/counter/' + encodeURIComponent(path) + '.json?start=2026-12-31&version=2', {credentials: 'omit', referrerPolicy: 'no-referrer'});
      if (response.status === 404) { element.textContent = '0'; return; }
      if (!response.ok) throw new Error('Counter unavailable');
      const data = await response.json();
      if (typeof data.count !== 'string' && typeof data.count !== 'number') throw new Error('Invalid count');
      element.textContent = String(data.count);
    } catch (_) { element.textContent = '\u2014'; }
  }
  let displayed = false;
  let counted = false;
  function ready() {
    if (document.visibilityState !== 'visible') return;
    // Re-read the preference on a restored or newly visible page.
    readPreference();
    if (!counted && !excluded && !navigator.webdriver) {
      counted = true;
      send(paths.visits, false);
      send(paths.views, true);
    }
    if (!displayed) {
      displayed = true;
      Object.entries(paths).forEach(([name, path]) => display(name, path));
    }
  }
  document.addEventListener('visibilitychange', ready);
  window.addEventListener('pageshow', event => {
    if (event.persisted) { counted = false; displayed = false; }
    ready();
  });
  ready();
})();
