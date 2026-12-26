// Copy buttons for sentences and commands, and the documentation search.
const live = document.createElement('span');
live.className = 'sr'; live.setAttribute('role', 'status');
document.querySelector('main')?.append(live);
function copyButton(source, text, name, cls) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = cls; b.textContent = 'Copy';
  b.setAttribute('aria-label', name);
  b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(text); b.textContent = live.textContent = 'Copied'; }
    catch {
      // Without access to the clipboard, the text is marked so that the reader can copy it.
      getSelection().selectAllChildren(source); b.textContent = 'Marked'; live.textContent = 'The text is marked. Copy it now.';
    }
    setTimeout(() => { b.textContent = 'Copy'; live.textContent = ''; }, 2500);
  });
  return b;
}
for (const p of document.querySelectorAll('.say blockquote p')) {
  const t = p.textContent.trim().replace(/’/g, "'"); p.after(copyButton(p, t, `Copy: ${t}`, 'copyit'));
}
for (const q of document.querySelectorAll('.said')) {
  const s = q.querySelector('span'), t = s.textContent.trim(); q.append(copyButton(s, t, `Copy: ${t}`, 'copyit'));
}
for (const pre of document.querySelectorAll('.code pre')) pre.after(copyButton(pre, pre.textContent.trimEnd(), `Copy: ${pre.textContent.trim().split('\n')[0]}`, ''));
// The menu beside a page is always open on wide screens and starts closed on narrow ones.
const menu = document.querySelector('.doc-nav details'), wide = matchMedia('(min-width: 901px)');
if (menu) { const fit = () => { menu.open = wide.matches; }; fit(); wide.addEventListener('change', fit); }
const field = document.getElementById('doc-search');
if (field) {
  const hits = document.getElementById('hits'), state = document.getElementById('search-state');
  field.closest('.search').hidden = false;
  let index;
  const load = () => index ??= fetch(field.dataset.index).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(() => { index = undefined; return null; });
  field.addEventListener('focus', load, { once: true });
  field.addEventListener('input', async () => {
    const q = field.value.trim().toLowerCase();
    if (q.length < 2) { hits.replaceChildren(); state.textContent = ''; return; }
    const data = await load();
    if (q !== field.value.trim().toLowerCase()) return;
    if (!data) { state.textContent = 'The search couldn’t load. The full list is below.'; return; }
    const words = q.split(/\s+/);
    const found = data.map(s => {
      const h = (s.page + ' ' + s.title).toLowerCase(), t = s.text.toLowerCase();
      if (!words.every(w => h.includes(w) || t.includes(w))) return null;
      return { s, score: words.filter(w => h.includes(w)).length * 5 + (t.includes(q) ? 2 : 0) };
    }).filter(Boolean).sort((a, b) => b.score - a.score);
    state.textContent = found.length ? `${found.length} ${found.length === 1 ? 'place' : 'places'} found${found.length > 12 ? ', the first 12 are shown' : ''}` : 'Nothing found. Try another word.';
    hits.replaceChildren(...found.slice(0, 12).map(({ s }) => {
      const li = document.createElement('li'), a = document.createElement('a'), p = document.createElement('p');
      a.href = s.url; a.textContent = s.title === s.page ? s.page : `${s.page}: ${s.title}`;
      const at = Math.max(0, s.text.toLowerCase().indexOf(words.find(w => s.text.toLowerCase().includes(w)) ?? '') - 60);
      const bit = s.text.slice(at, at + 190), w = words.find(x => bit.toLowerCase().includes(x));
      const i = w ? bit.toLowerCase().indexOf(w) : -1;
      p.append(at ? '…' : '');
      if (i >= 0) { const m = document.createElement('mark'); m.textContent = bit.slice(i, i + w.length); p.append(bit.slice(0, i), m, bit.slice(i + w.length)); } else p.append(bit);
      p.append('…'); li.append(a, p); return li;
    }));
  });
}
