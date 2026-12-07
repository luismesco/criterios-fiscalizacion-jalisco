const views = [...document.querySelectorAll('.view')];
const links = [...document.querySelectorAll('.navigation a')];
const paragraphView = document.querySelector('#parrafo-propuesto');
const deckView = document.querySelector('#fichas');
const sectionLinks = [...document.querySelectorAll('.section-navigation a')];

function showView() {
  const showParagraph = location.hash === '#parrafo-propuesto';
  const active = views.find(view => '#' + view.id === location.hash) ?? views[0];
  for (const view of views) view.hidden = view !== active;
  paragraphView.hidden = !showParagraph;
  deckView.hidden = showParagraph;

  for (const link of links) {
    if (link.hash === '#' + active.id || (active.id === 'cobertura' && link.hash === '#resumen')) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  for (const link of sectionLinks) {
    if (link.hash === (showParagraph ? '#parrafo-propuesto' : '#sentencias')) {
      link.setAttribute('aria-current', 'true');
    } else link.removeAttribute('aria-current');
  }
}

for (const link of document.querySelectorAll('a[href^="#"]')) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    showView();
    const navigation = link.closest('.navigation') ? links : sectionLinks;
    navigation.find(tab => tab.hash === link.hash)?.focus({ preventScroll: true });
  });
}

window.addEventListener('popstate', showView);
window.addEventListener('hashchange', showView);

const quoteDialog = document.querySelector('#cita-literal');
const quoteTitle = quoteDialog.querySelector('h2');
const quoteText = quoteDialog.querySelector('blockquote');
const quoteSource = quoteDialog.querySelector('a');

for (const button of deckView.querySelectorAll('[data-quote]')) {
  button.addEventListener('click', () => {
    const card = button.closest('article');
    const source = card.querySelector('.case-actions a');
    quoteTitle.textContent = card.querySelector('h2').textContent;
    quoteText.textContent = card.querySelector('blockquote').textContent;
    quoteSource.href = source.href;
    quoteSource.textContent = source.textContent;
    quoteDialog.showModal();
  });
}

for (const deck of document.querySelectorAll('.deck')) {
  const items = [...deck.querySelector('[data-items]').children];
  const pager = deck.querySelector('[data-pager]');
  const previous = pager.querySelector('[data-prev]');
  const next = pager.querySelector('[data-next]');
  const position = pager.querySelector('[data-position]');
  const filter = deck.querySelector('[data-filter]');
  let visibleItems = items;
  let current = 0;

  function showItem() {
    for (const item of items) item.hidden = item !== visibleItems[current];
    position.textContent = (current + 1) + ' de ' + visibleItems.length;
    previous.disabled = current === 0;
    next.disabled = current === visibleItems.length - 1;
    if (document.activeElement === previous && previous.disabled) next.focus();
    if (document.activeElement === next && next.disabled) previous.focus();
  }

  previous.addEventListener('click', () => { current -= 1; showItem(); });
  next.addEventListener('click', () => { current += 1; showItem(); });
  document.querySelector('#resumen a[href="#sentencias"]').addEventListener('click', () => {
    filter.value = 'todos';
    visibleItems = items;
    current = items.findIndex(item => item.hasAttribute('data-principal'));
    showItem();
  });
  filter.addEventListener('change', () => {
    visibleItems = filter.value === 'todos'
      ? items
      : items.filter(item => item.dataset.category === filter.value);
    current = 0;
    showItem();
  });
  pager.hidden = false;
  showItem();
}

const argumentParts = [...paragraphView.querySelectorAll('.argument-part')];
const argumentPrevious = paragraphView.querySelector('[data-argument-prev]');
const argumentNext = paragraphView.querySelector('[data-argument-next]');
const argumentPosition = paragraphView.querySelector('[data-argument-position]');
let argumentIndex = 0;

function showArgumentPart() {
  for (const [index, part] of argumentParts.entries()) part.hidden = index !== argumentIndex;
  argumentPosition.textContent = `${argumentIndex + 1} de ${argumentParts.length}`;
  argumentPrevious.disabled = argumentIndex === 0;
  argumentNext.disabled = argumentIndex === argumentParts.length - 1;
  if (document.activeElement === argumentPrevious && argumentPrevious.disabled) argumentNext.focus();
  if (document.activeElement === argumentNext && argumentNext.disabled) argumentPrevious.focus();
}

argumentPrevious.addEventListener('click', () => {
  argumentIndex -= 1;
  showArgumentPart();
});
argumentNext.addEventListener('click', () => {
  argumentIndex += 1;
  showArgumentPart();
});

document.querySelector('#copiar').addEventListener('click', async () => {
  const argument = [...paragraphView.querySelectorAll('.argument-part p')]
    .map(paragraph => paragraph.textContent.trim()).join('\n\n');
  const status = document.querySelector('#aviso-copia');
  status.textContent = '';
  try {
    await navigator.clipboard.writeText(argument);
    status.textContent = 'Argumento copiado.';
  } catch {
    const dialog = document.querySelector('#seleccion-copia');
    const text = dialog.querySelector('textarea');
    text.value = argument;
    dialog.showModal();
    text.focus();
    text.select();
  }
});

showArgumentPart();
showView();
