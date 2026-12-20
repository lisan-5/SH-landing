'use strict';

const one = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const header = one('header');
const menu = one('.toggle');
const finder = one('#finder');
const detail = one('#detail');
if (localPreview && (systemMotion.matches || previewMotion)) {
  const link = document.createElement('a');
  link.href = previewMotion ? '?motion=off' : '?motion=on';
  link.textContent = previewMotion ? 'Use system motion settings' : 'Preview animations';
  one('#extra-links').prepend(link);
}

function setMenu(open) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
}

function updateHeader() {
  header.classList.toggle('small', window.scrollY > 42);
}

updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });
menu.addEventListener('click', (event) => {
  setMenu(!header.classList.contains('open'));
  if (event.detail === 0 && header.classList.contains('open')) {
    one('#links a[href="#how"]').focus();
  }
});
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', (event) => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width: 860px)').addEventListener('change', () => setMenu(false));

for (const dialog of all('dialog')) {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    const r = dialog.getBoundingClientRect();
    if (
      event.target === dialog &&
      (event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom)
    )
      dialog.close();
  });
}

// All changes to the sample store stay on this device.
const collection = {
  letterpress: ['Varsity lettering', 'Lilac', 'Golden yellow', 'Deep purple', 'Natural canvas'],
  alpine: ['Mountain sunrise', 'Forest green', 'Burnt orange', 'Ocean blue', 'Natural canvas'],
};
const products = all('[data-item]');
let productIndex = 0;
const root = document.documentElement;
one('#variants').append(one('.choices').cloneNode(true));

function describeProduct() {
  one('#specs').href = 'product-' + products[productIndex].dataset.item + '/';
  const design = collection[root.dataset.design];
  const title = products[productIndex].querySelector('.name').textContent;
  one('#product-title').textContent = title;
  one('#caption').textContent = design[productIndex + 1] + ' · ' + design[0];
  one('.zoom .piece').className = 'piece ' + products[productIndex].dataset.item;
}

products.forEach((product, index) => {
  product.setAttribute('aria-haspopup', 'dialog');
  product.addEventListener('click', () => {
    productIndex = index;
    describeProduct();
    detail.showModal();
    detail.scrollTop = 0;
  });
});

for (const filter of all('[data-group]')) {
  filter.addEventListener('click', () => {
    for (const button of all('[data-group]')) button.setAttribute('aria-pressed', button === filter);
    for (const product of products) {
      product.hidden =
        filter.dataset.group !== 'all' && product.dataset.category !== filter.dataset.group;
    }
    one('#update').textContent = products.filter((p) => !p.hidden).length + ' items shown';
  });
}

for (const button of all('[data-look]')) {
  button.addEventListener('click', () => {
    const design = button.dataset.look;
    if (design === root.dataset.design && !root.hasAttribute('data-custom')) return;
    root.removeAttribute('data-custom');
    root.dataset.design = design;
    for (const option of all('[data-look]'))
      option.setAttribute('aria-pressed', option.dataset.look === design);
    describeProduct();
    one('#update').textContent = collection[design][0] + ' applied to all items';
    if (!reducedMotion.matches) {
      all('.shelf .piece, .zoom .piece').forEach((piece, i) => {
        piece.animate(
          [
            { opacity: 0.3, transform: 'scale(.94)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
          { duration: 320, delay: detail.open ? 0 : i * 40, easing: 'ease-out', fill: 'backwards' },
        );
      });
    }
  });
}

const volume = one('#quantity');
const markup = one('#markup');
const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});
function estimate() {
  for (const slider of [volume, markup]) {
    const fraction =
      (slider.valueAsNumber - Number(slider.min)) / (Number(slider.max) - Number(slider.min));
    slider.style.setProperty('--percent', fraction * 100 + '%');
  }
  one('#units').value = volume.valueAsNumber.toLocaleString('en-US');
  one('#dollars').value = usd.format(markup.valueAsNumber);
  markup.setAttribute('aria-valuetext', one('#dollars').value);
  one('#total').value = usd.format(volume.valueAsNumber * markup.valueAsNumber);
  document.dispatchEvent(new Event('fundchange'));
}
volume.addEventListener('input', estimate);
markup.addEventListener('input', estimate);
estimate();

// Use the same public store index as Spirit Hero's current Shopify storefront.
const query = one('#query');
const message = one('#message');
const results = one('.matches');
let timer;
let request;

function stopSearch() {
  clearTimeout(timer);
  request?.abort();
  request = null;
}

function storeLink(store) {
  const link = document.createElement('a');
  link.href = 'https://spirithero.com/collections/' + encodeURIComponent(store.shop_collection_handle);
  link.textContent = store.store_name;
  link.append(one('.actions svg').cloneNode(true));
  return link;
}

async function searchStores(term) {
  const url = '/api/stores?q=' + encodeURIComponent(term);
  const current = new AbortController();
  request = current;
  const timeout = setTimeout(() => current.abort(), 8500);
  try {
    const response = await fetch(url, {
      signal: current.signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    });
    if (!response.ok) throw new Error('Store search unavailable');
    const data = await response.json();
    if (current !== request) return;
    const stores = (data.storeData || []).filter(
      (item) => item.store_name && item.shop_collection_handle,
    );
    results.replaceChildren(...stores.slice(0, 5).map(storeLink));
    message.textContent =
      stores.length >= 5
        ? 'Showing five matches. Type more of the name to narrow your search.'
        : stores.length
          ? stores.length + (stores.length === 1 ? ' store found' : ' stores found')
          : 'No matching stores. Try a shorter name or check your organizer’s link.';
  } catch {
    if (current === request)
      message.textContent = 'Search is unavailable right now. Call 1-800-239-9948 for help.';
  } finally {
    clearTimeout(timeout);
  }
}

query.addEventListener('input', () => {
  stopSearch();
  results.replaceChildren();
  const term = query.value.trim();
  if (!/[\p{L}\p{N}]{3}/u.test(term) || /[%_*\\]/.test(term)) {
    message.textContent = term ? 'Enter at least three consecutive letters or numbers.' : '';
    return;
  }
  message.textContent = 'Searching…';
  timer = setTimeout(() => searchStores(term), 320);
});

for (const button of all('[data-search]')) {
  button.setAttribute('aria-haspopup', 'dialog');
  button.addEventListener('click', () => {
    if (header.classList.contains('open')) menu.focus();
    finder.showModal();
    query.focus();
  });
}
finder.addEventListener('close', () => {
  stopSearch();
  results.replaceChildren();
  message.textContent = '';
  query.value = '';
});

const moreToggle = one('#more-toggle');
const extraLinks = one('#extra-links');
function closeMore() {
  if (moreToggle.getAttribute('aria-expanded') === 'true')
    moreToggle.setAttribute('aria-expanded', 'false');
}
moreToggle.onclick = () =>
  moreToggle.setAttribute('aria-expanded', String(moreToggle.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', (e) => {
  if (!moreToggle.contains(e.target)) closeMore();
});
document.addEventListener('focusin', (e) => {
  if (!e.target.closest('.explore')) closeMore();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && moreToggle.getAttribute('aria-expanded') === 'true') {
    closeMore();
    moreToggle.focus();
  }
});
matchMedia('(max-width: 860px)').addEventListener('change', closeMore);
const routeLinks = all('#links a[href^="#"]');
// Use a narrow band below the navigation, sized in pixels for landscape screens.
let sectionSpy;
function watchSections() {
  sectionSpy?.disconnect();
  const inset = Math.round(innerHeight * 0.33);
  sectionSpy = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          for (const link of routeLinks) {
            if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
          }
        } else
          routeLinks
            .find((link) => link.hash === '#' + entry.target.id)
            ?.removeAttribute('aria-current');
      }
      moreToggle.classList.toggle('selected', !!extraLinks.querySelector('[aria-current]'));
    },
    { rootMargin: '-' + inset + 'px 0px -' + (innerHeight - inset - 2) + 'px 0px' },
  );
  for (const link of routeLinks) sectionSpy.observe(one(link.hash));
}
watchSections();
window.addEventListener('resize', watchSections);

query.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    event.preventDefault();
    finder.close();
  }
});
