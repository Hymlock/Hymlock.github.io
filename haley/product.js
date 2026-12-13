function revealCapability(){const id=location.hash.slice(1);if(!/^cap-[a-z]+$/.test(id))return;const d=document.getElementById(id);if(d instanceof HTMLDetailsElement)d.open=true;}
addEventListener('hashchange',revealCapability);revealCapability();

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
