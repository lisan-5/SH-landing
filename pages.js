const get = (s) => document.querySelector(s);
const filter = get('#filter'),
  category = get('#category');
if (filter) {
  const search = () => {
    let count = 0;
    const text = filter.value.trim().toLowerCase();
    for (const el of document.querySelectorAll('.tile,details')) {
      el.hidden =
        !el.textContent.toLowerCase().includes(text) ||
        !!(category?.value && el.firstElementChild.dataset.category !== category.value);
      if (!el.hidden) count++;
    }
    for (const section of document.querySelectorAll('.answers'))
      section.hidden = !section.querySelector('details:not([hidden])');
    get('#status').textContent = count ? '' : 'No matches. Try another word or call 1-800-239-9948.';
  };
  filter.oninput = search;
  if (category) category.onchange = search;
  search();
}
const guide = get('#guide');
if (guide) {
  guide.onchange = () => {
    const bulk = guide.elements.payer.value === 'one';
    get('#delivery').hidden = bulk;
    const [label, url, why] = {
      one: [
        'Bulk order',
        'bulk-orders',
        'One payment and one delivery. Request pricing with your quantities.',
      ],
      together: ['Flash sale', 'flash-sales', 'Plan for 36 prints per logo and one sorted delivery.'],
      home: ['On-demand store', 'on-demand', 'Each order ships separately with no apparel minimum.'],
      both: [
        'Flash sale + on demand',
        'flash-sales',
        'Open for group pickup, then keep selling with individual shipping.',
      ],
    }[bulk ? 'one' : guide.elements.ship.value];
    get('#recommend').innerHTML =
      '<h2>' +
      label +
      '</h2><p>' +
      why +
      '</p><a class="action" href="../' +
      url +
      '/">See how it works →</a>';
  };
  guide.onchange();
}
const quote = get('#quote');
if (quote) {
  const fields = quote.elements,
    select = fields.namedItem('item'),
    qty = fields.quantity;
  const params = new URLSearchParams(location.search);
  const sku = params.get('item');
  if ([...select.options].some((o) => o.value === sku)) select.value = sku;
  if (/^\d{1,6}$/.test(params.get('qty'))) qty.value = params.get('qty');
  const now = new Date();
  fields.deadline.min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  quote.oninput = () => {
    get('#draft').hidden = true;
    const min = Number(select.selectedOptions[0].dataset.min);
    get('#minimum').textContent = min
      ? 'Minimum ' +
        min +
        (select.value === 'socks' ? ' pairs' : ' items') +
        (qty.valueAsNumber < min ? ' · Below minimum. Ask us about alternatives.' : '')
      : 'Ask us to confirm the minimum.';
  };
  quote.oninput();
  quote.onsubmit = (e) => {
    e.preventDefault();
    const body = [
      'Group — ' + fields.group.value,
      qty.value + ' × ' + select.selectedOptions[0].textContent,
      fields.details.value,
      'Delivery — ' + fields.namedItem('location').value,
      'Needed by — ' + (fields.deadline.value || 'Flexible'),
    ].join('\n');
    get('#draft textarea').value = body;
    get('#draft a').href =
      'mailto:support@spirithero.com?subject=Bulk%20quote&body=' + encodeURIComponent(body);
    get('#draft').hidden = false;
    get('#draft textarea').focus();
  };
}

if ('IntersectionObserver' in window && Element.prototype.animate) {
  const running = new Set();
  const observer = new IntersectionObserver(
    (entries) => {
      let delay = 0;
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (reducedMotion.matches || target.matches(':focus-within')) continue;
        const photo = target.matches('.tile,.crew>*,.split>.photo');
        const animation = target.animate(
          [
            { opacity: 0.12, translate: photo ? '0 42px' : '0 20px', scale: photo ? 0.94 : 1 },
            { opacity: 1, translate: '0 0', scale: 1 },
          ],
          {
            duration: photo ? 690 : 510,
            delay: Math.min(delay, 250),
            fill: 'backwards',
            easing: 'cubic-bezier(.17,.77,.2,1)',
          },
        );
        running.add(animation);
        animation.onfinish = () => running.delete(animation);
        delay += 68;
      }
    },
    { rootMargin: '0px 0px -2% 0px' },
  );
  for (const node of document.querySelectorAll(
    '.intro p,.tile,.split>.photo,.crew>*,.timeline>*,.answers h2,footer>div',
  ))
    observer.observe(node);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      running.forEach((a) => a.cancel());
      running.clear();
    }
  });
}
