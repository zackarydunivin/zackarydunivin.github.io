const pieceLinks = Array.from(document.querySelectorAll('.bits a'));
const publications = document.getElementById('publications-container');
const piece = document.querySelector('article.piece');
const pieceTitle = document.getElementById('piece-title');
const pieceText = document.getElementById('piece-text');
const panel = piece.parentElement;
const homeTitle = document.title;
let renderVersion = 0;

function focusReading(target) {
  panel.scrollTop = 0;
  target.focus({ preventScroll: true });
  if (window.matchMedia('(max-width: 767px)').matches) {
    target.scrollIntoView({ block: 'start' });
  }
}

async function showReading() {
  const version = ++renderVersion;
  const selected = pieceLinks.find(link => link.hash === location.hash);
  const path = selected ? selected.hash.slice(1) + '.html' : 'publications.html';
  const content = selected ? pieceText : publications;
  const title = selected ? selected.textContent : 'Publications';

  for (const link of pieceLinks) {
    if (link === selected) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  publications.hidden = Boolean(selected);
  piece.hidden = !selected;
  pieceTitle.textContent = selected ? title : '';
  document.title = selected ? title + ' · ' + homeTitle : homeTitle;

  content.textContent = 'Loading…';
  if (selected || location.hash === '#publications') {
    focusReading(selected ? pieceTitle : publications);
  }

  try {
    const response = await fetch(path);
    if (!response.ok) throw new Error('Could not load ' + path);
    const html = await response.text();
    if (version === renderVersion) content.innerHTML = html;
  } catch {
    if (version !== renderVersion) return;
    const direct = document.createElement('a');
    direct.href = path;
    direct.textContent = 'Open ' + title + ' directly';
    content.replaceChildren('This panel could not load. ', direct);
  }
}

// Look up the destination so links inside loaded blurbs count the same as menu links.
function trackBlurbClick(event) {
  const link = event.target.closest('a[href]');
  if (!link) return;

  const blurb = pieceLinks.find(item => item.href === link.href);
  if (blurb?.dataset.analyticsEvent) {
    window.gtag?.('event', blurb.dataset.analyticsEvent, { send_to: 'G-GJ7JP35W8X' });
  }
}

document.addEventListener('click', trackBlurbClick);
document.addEventListener('auxclick', event => {
  if (event.button === 1) trackBlurbClick(event);
});

// A second click on the current piece should still take the reader to it.
for (const link of pieceLinks) {
  link.addEventListener('click', () => {
    if (link.hash === location.hash) focusReading(pieceTitle);
  });
}
window.addEventListener('hashchange', showReading);
showReading();
