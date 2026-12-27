// Opens the guide card an address such as #cap-sound points at.
function revealCapability() {
  const card = /^#cap-[a-z]+$/.test(location.hash) && document.querySelector(location.hash);
  if (!(card instanceof HTMLDetailsElement)) return;
  if (card.hidden) resetGuide();
  card.open = true;
  card.scrollIntoView();
}

// Search and status filters for the guide. Without this script every card still opens by itself.
const tools = document.querySelector('.guide-tools');
const search = document.getElementById('cap-search');
const cards = [...document.querySelectorAll('.cap-card')];
const filters = [...document.querySelectorAll('.guide-status button')];
const editions = [...document.querySelectorAll('.guide-ed button')];
const openAll = document.querySelector('.guide-all');
const result = document.querySelector('.guide-result');
const plain = text => text.toLowerCase().replace(/[‑-]/g, '-').replace(/[‘’]/g, "'");

function setAll(open) {
  cards.forEach(card => { card.open = open; });
  openAll.setAttribute('aria-pressed', String(open));
  openAll.textContent = open ? 'Close all' : 'Open all';
}
function showGuide() {
  const words = plain(search.value).split(/\s+/).filter(Boolean);
  const status = filters.find(b => b.getAttribute('aria-pressed') === 'true').dataset.filter;
  // Full has every ability; Lite leaves out the ones tagged Full only.
  const edition = editions.find(b => b.getAttribute('aria-pressed') === 'true')?.dataset.ed || '';
  const narrowed = words.length > 0 || status !== '' || edition !== '';
  let shown = 0;
  for (const card of cards) {
    const about = plain(card.querySelector('.cap-title').textContent);
    let inCard = 0;
    for (const item of card.querySelectorAll('.cap-items li')) {
      const text = about + ' ' + plain(item.textContent);
      const inEdition = edition !== 'lite' || item.dataset.ed !== 'full';
      item.hidden = !((!status || item.dataset.status === status) && inEdition && words.every(w => text.includes(w)));
      if (!item.hidden) inCard++;
    }
    card.hidden = inCard === 0;
    card.querySelector('.cap-count').firstChild.textContent = inCard;
    shown += inCard;
  }
  document.querySelectorAll('.guide-band').forEach(band => { band.hidden = !band.querySelector('.cap-card:not([hidden])'); });
  setAll(narrowed);
  result.textContent = !narrowed ? '' : shown === 0 ? 'Nothing matches that. Try another word.' : shown === 1 ? '1 match' : shown + ' matches';
}
function resetGuide() {
  search.value = '';
  filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === '')));
  editions.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ed === '')));
  showGuide();
}
if (tools && search) {
  tools.hidden = false;
  search.addEventListener('input', showGuide);
  for (const group of [filters, editions]) group.forEach(button => button.addEventListener('click', () => {
    group.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    showGuide();
  }));
  openAll.addEventListener('click', () => setAll(openAll.getAttribute('aria-pressed') !== 'true'));
}
addEventListener('hashchange', revealCapability);
// A second click on the same link leaves the address unchanged, so open the card here too.
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#cap-"]');
  if (link && link.hash === location.hash) setTimeout(revealCapability);
});
revealCapability();

const shotViewer = document.getElementById('haley-screenshot-viewer');
if (shotViewer instanceof HTMLDialogElement && typeof shotViewer.showModal === 'function') {
  const closeShot = shotViewer.querySelector('.shot-viewer-close');
  const title = shotViewer.querySelector('h2');
  const figure = shotViewer.querySelector('figure');
  const image = figure.querySelector('img');
  const caption = figure.querySelector('figcaption');
  let openedFrom = null;
  let backdropPress = false;

  document.querySelectorAll('.haley-product .shot > a').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const thumbnail = link.querySelector('img');
      if (!thumbnail) return;
      const sourceCaption = link.closest('figure').querySelector('figcaption');
      title.textContent = thumbnail.alt || 'Haley screenshot';
      image.alt = thumbnail.alt;
      image.src = link.href;
      caption.textContent = sourceCaption?.textContent || '';
      try { shotViewer.showModal(); } catch { return; }
      event.preventDefault();
      openedFrom = link;
      figure.scrollTop = 0;
      closeShot.focus({preventScroll: true});
    });
  });

  closeShot.addEventListener('click', () => shotViewer.close());
  shotViewer.addEventListener('pointerdown', event => { backdropPress = event.target === shotViewer; });
  shotViewer.addEventListener('click', event => {
    if (backdropPress && event.target === shotViewer) {
      const box = shotViewer.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) shotViewer.close();
    }
    backdropPress = false;
  });
  shotViewer.addEventListener('close', () => {
    image.removeAttribute('src');
    const link = openedFrom;
    openedFrom = null;
    link?.focus({preventScroll: true});
  });
}
