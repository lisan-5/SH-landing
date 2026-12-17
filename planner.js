// Published order types and thresholds come from Spirit Hero's FAQ and minimums guide.
const ranges = {
  apparel: ['Printed apparel', 24, 'tee', 'A shared screen print across tees and hoodies.'],
  hat: ['Embroidered caps', 24, 'cap', 'A separate minimum applies for each specialty item type.'],
  tote: ['Tote bags', null, 'tote', 'Ask our team about the specific bag and artwork.'],
  bottles: ['Water bottles', 48, null, 'Available on demand after a group sale.'],
  socks: ['Knit socks (pairs)', 50, null, 'Count one pair as one item.'],
  signs: ['Yard signs', 24, null, 'Sign orders run separately from apparel.'],
  lanyards: ['Lanyards', 100, null, 'Confirm hardware and printing with a specialist.'],
  magnets: ['Car magnets', 100, null, 'Ask about shapes and sizes.'],
};
const go = (view, label, style = 'btn') =>
  `<button class="${style}" data-view="${view}">${label} ${arrow}</button>`;
const ext = (url, label) =>
  `<a class="text-link" href="${url}" target="_blank" rel="noopener">${label} ↗</a>`;
const opts = (values, v) =>
  Object.entries(values)
    .map(([k, label]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${label}</option>`)
    .join('');
const groups = ['Team', 'School or PTA', 'Company', 'Club', 'Nonprofit', 'Event', 'Other'];
const methods = {
  individual: 'Everyone orders and pays online',
  single: 'One order and one payment',
  repeat: 'Reorders for an existing store',
};
const rangeNames = Object.fromEntries(Object.entries(ranges).map(([k, v]) => [k, v[0]]));
const localDay = (day = new Date()) =>
  [
    day.getFullYear(),
    String(day.getMonth() + 1).padStart(2, '0'),
    String(day.getDate()).padStart(2, '0'),
  ].join('-');
const friendly = (iso) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
pages.guide = () => {
  panel(
    'Who’s placing the order?',
    'Ordering options',
    `<div class="guide-cards">
  <button data-method="individual"><span class="piece hoodie"></span><b>Flash sale</b><small>Everyone pays online. You receive one sorted shipment after 2–3 weeks of ordering. Plan for 36 prints per logo.</small></button>
  <button data-method="repeat"><span class="piece cap"></span><b>On demand</b><small>Shoppers reorder from your existing store. Each order ships directly to them, with no minimum.</small></button>
  <button data-method="single"><span class="piece tote"></span><b>Bulk order</b><small>One buyer, one delivery. Get a quote for known quantities and sizes. Minimums depend on the item.</small></button>
  </div><div class="line-actions">${go('plan', 'Check my quantities')}${go('catalog', 'Browse products', 'text-link')}</div>`,
  );
  all('[data-method]').forEach(
    (b) =>
      (b.onclick = () => {
        project.method = b.dataset.method;
        navigate('plan');
      }),
  );
};
pages.catalog = () => {
  panel(
    'Build your collection.',
    'Product catalog',
    `<p>Choose a product to plan an order. Quantities here apply to bulk orders.</p>
    <div class="catalog-photos">${products.map((p, i) => `<button data-zoom="${i}"><span class="tile"><span class="piece ${p.dataset.item}"></span></span>${p.querySelector('.name').textContent.trim()}</button>`).join('')}</div>
    <div class="catalog-list">${Object.entries(ranges)
      .map(
        ([k, [name, min]]) =>
          `<button data-product="${k}"><b>${name}</b><small>${min ? 'Min. ' + min : 'Ask for minimum'}</small>${arrow}</button>`,
      )
      .join('')}</div>
    <div class="line-actions">${go('studio', 'Try your logo')}${ext('https://bulk.spirithero.com/', 'Full bulk catalog')}</div>`,
  );
  all('[data-product]').forEach(
    (b) =>
      (b.onclick = () => {
        project.kind = b.dataset.product;
        navigate('bulk');
      }),
  );
  all('[data-zoom]').forEach(
    (b) =>
      (b.onclick = () => {
        journey.close();
        products[b.dataset.zoom].click();
      }),
  );
};
pages.bulk = () => {
  project.method = 'single';
  project.raise = false;
  pages.plan();
};
pages.plan = () => {
  panel(
    'Plan your order.',
    '01 / 02   ·   Order assistant',
    `
    <form id="plan-form">
      <div class="fields">
      <label>Organization name <input name="org" maxlength="48" placeholder="Optional"></label>
      <label>Group type<select name="group">${opts(Object.fromEntries(groups.map((x) => [x, x])), project.group)}</select></label>
      <label>First product<select name="kind">${opts(rangeNames, project.kind)}</select></label>
      <label>Estimated quantity<input type="number" name="amount" min="1" max="100000" value="${project.amount}" required></label>
      <label>Ordering preference<select name="method">${opts(methods, project.method)}</select></label>
      <label>Needed by (optional)<input type="date" name="deadline" min="${localDay()}" value="${project.date}"></label>
      </div>
      <label class="check"><input type="checkbox" name="raise" ${project.raise ? 'checked' : ''}> Add ${usd.format(+markup.value)} per item for fundraising</label>
      <div class="line-actions"><button class="btn">See my recommendation ${arrow}</button><button type="button" class="under" id="show-design">Edit store preview</button></div>
    </form>`,
  );
  const f = one('#plan-form');
  function updatePlanTitle() {
    const bulk = f.elements.method.value === 'single';
    f.elements.raise.disabled = bulk;
    f.elements.raise.closest('label').hidden = bulk;
    one('#view-title').textContent =
      f.elements.method.value === 'single'
        ? 'Plan a bulk order.'
        : f.elements.method.value === 'repeat'
          ? 'Plan a reorder.'
          : f.elements.kind.value === 'signs'
            ? 'Plan a sign sale.'
            : 'Plan your order.';
  }
  updatePlanTitle();
  f.addEventListener('change', updatePlanTitle);
  f.elements.org.value = project.name;
  function capture() {
    const values = new FormData(f);
    Object.assign(project, {
      name: values.get('org').trim(),
      group: values.get('group'),
      kind: values.get('kind'),
      amount: f.elements.amount.validity.valid ? Number(values.get('amount')) : project.amount,
      method: values.get('method'),
      date: values.get('deadline'),
      raise: values.has('raise'),
    });
    showCustomer();
  }
  one('#show-design').onclick = () => {
    capture();
    navigate('studio');
  };
  f.onsubmit = (e) => {
    e.preventDefault();
    capture();
    navigate('result');
  };
};
function recommend(p) {
  const [name, min] = ranges[p.kind];
  const groupMin = { apparel: 36, hat: 36, socks: 36, signs: 24 }[p.kind];
  const bulk = p.method === 'single';
  const existing = p.method === 'repeat';
  const requirement = bulk ? min : groupMin;
  const short = !!requirement && requirement > p.amount;
  const special = p.kind === 'signs';
  let heading, why, timing;
  if (existing) {
    heading = 'On-demand store';
    why =
      'Use your existing store for individual reorders after the flash sale. There’s no minimum, and orders ship directly to each buyer. Check that your product is available there.';
    timing = 'Find your store to check current pricing and delivery options.';
  } else {
    heading = bulk ? 'Bulk order' : special ? 'Yard sign sale' : 'Flash sale';
    why = bulk
      ? 'One payment and one delivery suit your group. Ask for a quote based on sizes and artwork.'
      : special
        ? 'Run a separate sign sale to collect individual orders. Confirm the artwork and pickup point with our team.'
        : 'Each shopper orders online. We deliver sorted orders together, then keep your store open for on-demand purchases.';
    if (!requirement) {
      heading = 'Check with a specialist';
      why += ' Confirm the minimum and availability for this product before committing.';
    } else if (short) {
      heading = bulk ? 'Review your bulk quantity' : 'Review your group size';
      why += ` You’re ${requirement - p.amount} short of the ${requirement}-item minimum for ${name.toLowerCase()}. ${bulk ? 'Ask for an alternative or increase the quantity.' : 'If the sale falls short, extend it or cover the remaining minimum.'}`;
    } else {
      why += ` Your estimate meets the ${requirement}-item minimum${bulk || special ? '.' : p.kind === 'apparel' ? ' for a single print design.' : ' for this item type alone.'}`;
    }
    if (bulk && p.raise)
      why += ' For automatic fundraising, compare a flash sale with individual payments.';
    timing =
      bulk || special
        ? 'Confirm your production and shipping schedule before committing.'
        : 'Allow 2–3 weeks for the ordering window, plus setup, production and shipping.';
  }
  if (special && !bulk && !existing) why += ' Signs start at $20 each, plus $5 for a name.';
  if (p.date) {
    const days = Math.round((Date.parse(p.date) - Date.parse(localDay())) / 86400000);
    timing += ` ${days} ${days === 1 ? 'day' : 'days'} until ${friendly(p.date)}. ${!bulk && !existing && !special && days <= 21 ? 'The sale alone could fill that window. Ask about a bulk order today.' : 'Confirm this date with the team.'}`;
  }
  return { heading, why, timing, existing, bulk };
}
function brief() {
  const p = project,
    r = recommend(p);
  return [
    p.name || p.group,
    p.group + ' • ' + p.amount + ' × ' + rangeNames[p.kind],
    methods[p.method],
    ...(p.kind === 'signs' && p.method === 'individual'
      ? [
          one('[data-personal=yes]').getAttribute('aria-pressed') === 'true'
            ? 'Personalized yard signs ($25 each)'
            : 'Class yard signs ($20 each)',
        ]
      : []),
    p.date ? 'Needed by ' + friendly(p.date) : 'Flexible date',
    p.raise && p.method !== 'single'
      ? 'Fundraising requested at ' +
        usd.format(+markup.value) +
        ' per item. Estimated proceeds ' +
        usd.format(p.amount * markup.value) +
        '.'
      : 'No fundraising requested',
    p.style === 'custom' ? 'Custom logo to supply' : collection[p.style][0] + ' sample',
    'Preferred accent ' + p.color,
    r.heading,
    r.why,
    r.timing,
  ].join('\n');
}
pages.result = () => {
  const r = recommend(project);
  panel(
    r.heading,
    '02 / 02   ·   Your recommendation',
    `<div class="summary"><div class="tile"><span class="piece ${ranges[project.kind][2] || 'hoodie'}"></span></div>
  <div><b id="plan-name"></b><p>${r.why}</p><p>${r.timing}</p></div></div>
  ${project.raise ? '<p class="callout">' + (r.bulk ? 'A bulk quote excludes store fundraising.' : 'At ' + usd.format(+markup.value) + ' extra per item, ' + project.amount + ' sales would raise ' + usd.format(project.amount * markup.value) + '.') + ' <button class="under" id="estimate-more">Plan fundraising</button></p>' : ''}
  <div class="line-actions">${r.existing ? '<button class="btn" id="locate">Find my store</button>' : go('request', r.bulk ? 'Request a quote' : 'Request setup')}${go('plan', 'Edit details', 'text-link')}<button id="save-plan" class="under">Save plan</button></div>
  <p class="note">This estimate uses Spirit Hero’s <a class="under" href="https://spirithero.com/pages/faq" target="_blank" rel="noopener">ordering rules</a>. The team confirms final pricing, product availability and delivery.</p>`,
  );
  one('#plan-name').textContent =
    (project.name || project.group) + ' · ' + project.amount + ' × ' + rangeNames[project.kind];
  one('#save-plan').onclick = () =>
    download(new Blob([brief()], { type: 'text/plain' }), 'Spirit-Hero-plan.txt');
  if (r.existing)
    one('#locate').onclick = () => {
      journey.close();
      one('.pitch [data-search]').click();
    };
  if (project.raise)
    one('#estimate-more').onclick = () => {
      journey.close();
      setMode('sales');
      volume.max = Math.max(1000, project.amount);
      volume.value = project.amount;
      estimate();
      one('#fundraising').scrollIntoView();
      one('#return-plan').hidden = false;
    };
};
pages.request = () => {
  const subject = project.method === 'single' ? 'Bulk quote request' : 'New store request';
  panel(
    subject,
    'Your next step',
    `<p>Review your plan and choose how to contact our team. Attach your logo or preview separately if needed.</p>
    <pre id="brief"></pre>
    <div class="line-actions"><a class="btn" id="compose">Open email draft ↗</a>${go('demo', 'Book a call', 'text-link')}<button class="under" data-save>Save preview</button></div>
    <p class="note">Email support@spirithero.com or call <a href="tel:+18002399948">1-800-239-9948</a>, extension 2. Nothing is sent until you send your email. ${go('plan', 'Edit plan', 'text-link')}</p>`,
  );
  one('#brief').textContent = brief();
  one('#compose').href =
    'mailto:support@spirithero.com?subject=' +
    encodeURIComponent(subject) +
    '&body=' +
    encodeURIComponent(brief());
};
pages.about = () =>
  panel(
    'It started in a living room.',
    'About Spirit Hero',
    `
  <div class="story"><span class="patch alpine"></span><p>Matt volunteered to organize spirit wear at his son’s school. Soon his living room was full of shirts. He had to match checks to order forms, sort boxes and answer requests for sizes he’d already run out of.</p>
  <p>He put the store online so families could order directly. Today, a team of designers, store specialists and production staff handles the work for groups across the US.</p></div>
  <div class="numbers"><div><b>100,000+</b> orders fulfilled</div><div><b>$400,000+</b> returned to schools</div><div><b>1,519</b> Google reviews</div></div>
  <div class="line-actions">${ext('https://spirithero.com/pages/spirit-hero-timeline', 'Company milestones')}${ext('https://spirithero.com/pages/the-team', 'Meet the team')}</div>`,
  );
pages.payouts = () =>
  panel(
    'When do we get paid?',
    'Fundraising',
    `<div class="story"><p>Keep the amount you add to each item. Track sales in your dashboard and choose a check or ACH payment.</p><h3>Flash sales</h3><p>Processing begins when the group sale closes.</p><h3>On-demand stores</h3><p>Payments are processed on the first day of each quarter, with a $20 minimum payout.</p></div>
<div class="line-actions">${go('plan', 'Plan a sale')}${ext('https://spirithero.com/pages/faq', 'Read the FAQ')}</div>`,
  );
function service(booking) {
  const url = booking
    ? 'https://calendly.com/spirithero-dana'
    : 'https://form.jotform.com/250270287292154';
  const title = booking ? 'Book a demo' : 'Contact support';
  panel(
    title,
    booking ? 'Meet a specialist' : 'Customer care',
    `<p>${booking ? 'Choose a time to discuss your gear, order quantities and launch date.' : 'For order questions, include your store name and order number. You can also call us at <a class="under" href="tel:+18002399948">1-800-239-9948</a>.'}</p>
  <div class="line-actions">${ext(url, booking ? 'Open calendar in a new tab' : 'Open support form in a new tab')}${booking ? go('plan', 'Prepare an order plan', 'text-link') : '<button class="under" id="locate">Find my store</button>'}</div>
  <iframe class="service" title="${title}" src="${url}" referrerpolicy="no-referrer"></iframe>`,
  );
  if (!booking)
    one('#locate').onclick = () => {
      journey.close();
      one('.pitch [data-search]').click();
    };
}
pages.demo = () => service(true);
pages.support = () => service(false);
const feedback = [
  ['Jed and his team couldn’t have made it easier for me.', 'Rachel'],
  [
    'The amount of help, guidance, follow up and ownership you get from this company is unmatched.',
    'Brittany',
  ],
  ['Easy to work with and got soft and well designed sweatshirts!', 'Sara'],
  ['The sign is of high quality. Would definitely use Spirit Hero services again. Thanks.', 'Jack B.'],
  ['Great products and customer service. We’ve ordered a few times for my son’s school.', 'Brooke'],
];
all('.reviews button').forEach(
  (btn, i) =>
    (btn.onclick = () => {
      const j =
        (Number(one('.reviews small').textContent.split(' ')[0]) - 1 + (i ? 1 : -1) + feedback.length) %
        feedback.length;
      one('blockquote').textContent = '“' + feedback[j][0] + '”';
      one('figcaption').textContent = feedback[j][1] + ' · Spirit Hero customer';
      one('.reviews small').textContent = j + 1 + ' / ' + feedback.length;
    }),
);

const goal = one('#goal'),
  proposal = one('#proposal');
let byGoal = false;
function setMode(mode) {
  byGoal = mode === 'goal';
  one('#sales-field').hidden = byGoal;
  one('#goal-field').hidden = !byGoal;
  one('#target').hidden = !byGoal;
  all('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === mode));
  targets();
}
function targets() {
  const valid = goal.validity.valid;
  proposal.disabled = byGoal && !valid;
  const n = goal.valueAsNumber;
  one('#comparison').innerHTML = valid
    ? [5, 10, 15, 20]
        .map(
          (v) =>
            `<button data-rate="${v}" aria-pressed="${v === +markup.value}"><small>${usd.format(v)} each</small><b>${Math.ceil(n / v).toLocaleString('en-US')}</b><small>items</small></button>`,
        )
        .join('')
    : '';
  one('#target').textContent = valid
    ? `Sell ${Math.ceil(n / markup.value).toLocaleString('en-US')} items to reach ${usd.format(n)}.`
    : 'Enter a whole dollar amount from $1 to $1,000,000.';
  document.dispatchEvent(new Event('fundchange'));
}
one('#comparison').onclick = (e) => {
  const b = e.target.closest('[data-rate]');
  if (b) {
    markup.value = b.dataset.rate;
    estimate();
    targets();
    one('[data-rate="' + markup.value + '"]').focus();
  }
};
all('[data-mode]').forEach((b) => (b.onclick = () => setMode(b.dataset.mode)));
markup.addEventListener('input', targets);
goal.addEventListener('input', targets);
proposal.insertAdjacentHTML(
  'afterend',
  '<button class="under" id="return-plan" data-view="result" hidden>Return to order plan</button>',
);
// One A4 page. Draw the proposal with the local typefaces so names retain their glyphs.
function pdfPage(c) {
  const bytes = Uint8Array.from(atob(c.toDataURL('image/jpeg', 0.94).split(',')[1]), (ch) =>
    ch.charCodeAt(0),
  );
  const parts = [],
    pos = [0];
  let size = 0;
  function emit(text) {
    const data = typeof text === 'string' ? new TextEncoder().encode(text) : text;
    parts.push(data);
    size += data.length;
  }
  function object(id, content) {
    pos.push(size);
    emit(id + ' 0 obj\n' + content + '\nendobj\n');
  }
  emit('%PDF-1.4\n');
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  object(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  object(
    3,
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Sheet 5 0 R >> >> /Contents 4 0 R >>',
  );
  const cmd = 'q 595 0 0 842 0 0 cm /Sheet Do Q';
  object(4, '<< /Length ' + cmd.length + ' >>\nstream\n' + cmd + '\nendstream');
  pos.push(size);
  emit(
    `5 0 obj\n<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`,
  );
  emit(bytes);
  emit('\nendstream\nendobj\n');
  const start = size;
  emit('xref\n0 6\n0000000000 65535 f \n');
  pos.slice(1).forEach((n) => emit(String(n).padStart(10, '0') + ' 00000 n \n'));
  emit('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + start + '\n%%EOF');
  return new Blob(parts, { type: 'application/pdf' });
}
proposal.onclick = async () => {
  if (byGoal && !goal.reportValidity()) return;
  const rate = +markup.value;
  const goalMode = byGoal;
  const amount = goalMode ? +goal.value : volume.value * rate;
  const qty = Math.ceil(amount / rate);
  const c = canvas(1190, 1684);
  const text = (t, x, y, size = 31, bold = 480, color = '#211832', width = 990) => {
    c.font = bold + ' ' + size + 'px Inter, Arial';
    c.fillStyle = color;
    c.fillText(t, x, y, width);
  };
  c.fillStyle = 'white';
  c.fillRect(0, 0, 1190, 1684);
  fit(c, await imgFrom(merchSheets.mark), 96, 84, 330, 70);
  text(friendly(localDay()), 845, 137, 26);
  text('Fundraising proposal', 96, 295, 75, 670);
  // Keep the name readable even if the team uses a white or pastel accent.
  c.fillStyle = project.color;
  c.fillRect(96, 330, 10, 44);
  text(project.name || 'Our group', 126, 368, 39, 580, '#322943', 960);
  c.fillStyle = '#f4edff';
  c.fillRect(96, 445, 998, 294);
  text(goalMode ? 'Fundraising goal' : 'Estimated proceeds', 140, 514);
  text(usd.format(amount), 140, 620, 91, 680, '#6328a0');
  text(
    qty.toLocaleString('en-US') +
      ' items × ' +
      usd.format(rate) +
      ' per item = ' +
      usd.format(qty * rate),
    140,
    692,
    32,
    550,
  );
  text('Amount added per item', 96, 856, 31, 640);
  text('Items needed', 787, 856, 31, 640);
  [5, 10, 15, 20].forEach((v, i) => {
    const y = 934 + i * 78;
    c.fillStyle = '#e8e2ef';
    c.fillRect(96, y - 53, 998, 2);
    text(usd.format(v), 96, y);
    text(Math.ceil(amount / v).toLocaleString('en-US'), 787, y);
  });
  text('Proposed next steps', 96, 1290, 38, 650);
  text('Approve the artwork, confirm minimums and share the store link.', 96, 1360, 29);
  text('Track sales online and choose a check or ACH payout.', 96, 1415, 29);
  text('Estimates assume a uniform amount added to each item sold.', 96, 1530, 26, 450, '#534960');
  text('spirithero.com    /    1-800-239-9948', 96, 1595, 26, 620);
  download(pdfPage(c.canvas), 'Spirit-Hero-fundraiser.pdf');
};

// Only the group order is passed on to the planner. Individual names are private.
pages.signs = () => {
  project.kind = 'signs';
  project.method = 'individual';
  pages.plan();
};
const grad = one('#grad');
function fitSign() {
  const name = one('.grad-name');
  name.textContent = grad.value.trim() || grad.placeholder;
  name.style.transform =
    'scale(' + Math.min(1, (one('.board').clientWidth * 0.8) / Math.max(1, name.scrollWidth)) + ')';
}
grad.addEventListener('input', fitSign);
new ResizeObserver(fitSign).observe(one('.board'));
document.fonts.ready.then(fitSign);
for (const swatch of all('[data-sign]')) {
  swatch.onclick = () => {
    one('.yard').style.setProperty('--sign', swatch.dataset.sign);
    for (const option of all('[data-sign]')) option.setAttribute('aria-pressed', option === swatch);
  };
}
