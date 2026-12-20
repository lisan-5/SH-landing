const fs = require('node:fs');
const create = 'https://spirithero.com/pages/create-an-online-store',
  signs = 'https://spirithero.com/pages/yard-sign-in-take-form',
  call = 'https://calendly.com/spirithero-dana',
  bulk = 'https://bulk.spirithero.com/products';
const link = (url, label, cls = '') => `<a class="${cls}" href="${url}">${label}</a>`;
const pages = [],
  nav =
    link('../', '<img src="../assets/mark.png" width="124" alt="Spirit Hero home">') +
    '<nav>' +
    [
      ['catalog', 'Products'],
      ['help-me-choose', 'Store options'],
      ['our-story', 'Our story'],
      ['faq', 'FAQ'],
      ['contact', 'Contact'],
    ]
      .map(([p, n]) => link('../' + p + '/', n))
      .join('') +
    '</nav>' +
    link(call, 'Book a call', 'action');
const actions = (
  url = create,
  name = 'Create a free store',
  next = '../help-me-choose/',
  text = 'Help me choose',
) => '<div class="acts">' + link(url, name + ' ↗', 'action') + link(next, text) + '</div>';
function page(path, title, heading, desc, body, schema = {}) {
  fs.mkdirSync(path, { recursive: true });
  pages.push(path);
  const meta = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description: desc,
    ...schema,
  };
  fs.writeFileSync(
    path + '/index.html',
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | Spirit Hero</title><meta name="description" content="${desc}"><link rel="stylesheet" href="../pages.css"><script type="application/ld+json">${JSON.stringify(meta)}</script><script defer src="../motion-preference.js"></script><script defer src="../pages.js"></script></head>
 <body><a class="skip" href="#main">Skip to content</a><header>${nav}</header><main id="main"><div class="intro"><h1>${heading}</h1><p>${desc}</p></div>${body}</main>
 <footer><div><img src="../assets/mark.png" width="160" alt="Spirit Hero"><h2>Talk to <em>our team.</em></h2><a href="tel:+18002399948">1-800-239-9948</a> · ${link(call, 'Book a call')}<br>${link('mailto:support@spirithero.com', 'support@spirithero.com')}</div><div>${['flash-sales', 'on-demand', 'bulk-orders', 'yard-signs', 'graduation'].map((f, i) => link('../' + f + '/', ['Flash sales', 'On-demand stores', 'Bulk orders', 'Yard signs', 'Graduation'][i])).join('')}</div><div>${link('../#find-store', 'Find a store')}${link('../catalog/', 'Products')}${link('../our-story/', 'Our story')}${link('../faq/', 'FAQ')}${link('../contact/', 'Contact')}</div></footer></body></html>`,
  );
}
const items = [
  [
    'hoodie',
    'Pullover hoodie',
    'Apparel',
    'hoodie',
    'A warm layer for early practices and chilly stands.',
    'Fleece • Screen print',
    24,
  ],
  [
    'cap',
    'Classic cap',
    'Accessories',
    'cap',
    'Keep embroidery clear with a simple mark on the front panel.',
    'Structured or relaxed • Embroidery',
    24,
  ],
  [
    'tee',
    'Everyday tee',
    'Apparel',
    'tee',
    'Use one design across a range of sizes for your group.',
    'Cotton or blend • Screen print',
    24,
  ],
  [
    'tote',
    'Canvas tote',
    'Accessories',
    'tote',
    'A reusable carryall for welcome kits and event giveaways.',
    'Canvas • Print',
  ],
  [
    'grad-shirts',
    'Graduation shirts',
    'Graduation',
    'grad-tee.png',
    'Choose a class year, printed names from a CSV or signatures on a template.',
    'Apparel • Screen print',
    24,
    'graduation',
  ],
  [
    'grad-signs',
    'Graduation yard signs',
    'Graduation',
    'kindergarten.png',
    'Weatherproof signs with a 30-inch metal H-stake.',
    '18 × 24 inches • UV-coated print',
    24,
    'yard-signs',
  ],
  [
    'crewnecks',
    'Crewneck sweatshirts',
    'Apparel',
    'sweatshirts',
    'A crew neck leaves space for a bold chest print.',
    'Fleece • Screen print',
    24,
  ],
  [
    'polos',
    'Polos',
    'Apparel',
    'polos',
    'A small embroidered logo works well for staff uniforms.',
    'Knit • Embroidery',
    24,
  ],
  [
    'jackets',
    'Jackets',
    'Apparel',
    'jackets',
    'Ask about lining and shell weight for outdoor events.',
    'Outerwear • Embroidery',
    24,
  ],
  [
    'pants',
    'Sweatpants',
    'Apparel',
    'sweatpants',
    'Pair with a matching hoodie for team travel.',
    'Fleece • Screen print',
    24,
  ],
  [
    'flannel',
    'Flannel pants',
    'Apparel',
    'flannel pants',
    'Choose a plaid and a contrasting leg design.',
    'Flannel • Ask about decoration',
  ],
  [
    'socks',
    'Knit socks',
    'Accessories',
    'knitted socks',
    'Turn a team pattern into a custom knit. Quantities are in pairs.',
    'Custom knit • Bulk only',
    50,
  ],
  [
    'bottles',
    'Water bottles',
    'Accessories',
    'water bottles',
    'Tell us the capacity and lid type you have in mind.',
    'Metal or plastic • Decoration varies',
    48,
  ],
  [
    'lanyards',
    'Lanyards',
    'Accessories',
    'lanyards',
    'Consider clip type, strap width and repeating artwork.',
    'Fabric strap • Bulk only',
    100,
  ],
  [
    'magnets',
    'Car magnets',
    'Accessories',
    'car magnets',
    'Send the dimensions and outline for your design.',
    'Magnetic backing • Bulk only',
    100,
  ],
  [
    'flags',
    'Flags',
    'Accessories',
    'flags',
    'Share the display location so we can match the size and mounting.',
    'Fabric • Print',
  ],
];
function visual([id, name, group, art]) {
  if (art.endsWith('.png')) return '<img src="../assets/' + art + '" alt="' + name + ' example">';
  if (['hoodie', 'tee', 'cap', 'tote'].includes(art)) return '<span class="swatch ' + art + '"></span>';
  return '<img src="../assets/' + id + '.svg" alt="">';
}
const tiles = (rows) =>
  '<div class="grid">' +
  rows
    .map((item) =>
      link(
        '../product-' + item[0] + '/',
        '<div class="photo" data-category="' +
          item[2] +
          '">' +
          visual(item) +
          '</div><b>' +
          item[1] +
          ' ↗</b><small>' +
          item[5] +
          '</small>',
        'tile',
      ),
    )
    .join('') +
  '</div>';
page(
  'catalog',
  'Custom apparel and accessories',
  'The product <em>catalog.</em>',
  'Browse by product type for stores, group orders and graduation. Select a product for decoration options and minimums.',
  '<p class="catalog-jump">' +
    link(bulk, 'Browse all bulk styles ↗') +
    '</p><div class="tools"><input type="search" id="filter" aria-label="Search products"  placeholder="Search products"><select id="category" aria-label="Category"><option value="">All categories</option><option>Apparel</option><option>Accessories</option><option>Graduation</option></select></div>' +
    tiles(items) +
    '<p role="status" id="status"></p>' +
    actions(bulk, 'Full bulk catalog', '../bulk-orders/', 'Request a quote'),
  { '@type': 'CollectionPage' },
);
for (const item of items) {
  const [id, name, group, art, desc, method, min, service] = item;
  const main = service === 'yard-signs' ? signs : '../bulk-orders/?item=' + id + '#quote';
  const size =
    group === 'Apparel' || id === 'grad-shirts'
      ? 'Ask for the youth and adult size chart for your chosen style.'
      : id === 'grad-signs'
        ? '18 × 24 inches.'
        : 'Confirm dimensions and fit with the team.';
  page(
    'product-' + id,
    name,
    name,
    desc,
    `<section class="split"><div class="photo">${visual(item)}</div><div>${link('../catalog/', '← All products')}<h2>Order <em>details.</em></h2><dl><dt>Style and decoration</dt><dd>${method}</dd><dt>Size</dt><dd>${size}</dd><dt>Colors</dt><dd>${link('https://spirithero.com/pages/color-chart', 'See the color chart ↗')} · Availability varies by style.</dd><dt>Bulk minimum</dt><dd>${min ? min + (id === 'socks' ? ' pairs' : ' items') : 'Ask for a quote'}</dd></dl><p>We’ll confirm material, sizes, colors and decoration before production.</p>${actions(main, service === 'yard-signs' ? 'Start a sign sale' : 'Request a quote', service ? '../' + service + '/' : bulk + '?q=' + encodeURIComponent(name), service ? 'Explore graduation' : 'See bulk styles')}</div></section>`,
    { '@type': 'ItemPage' },
  );
}

const faq = {
  'Online stores': [
    [
      'Who can open a store?',
      'Schools, teams, companies, clubs and event organizers can all request a free store.',
    ],
    [
      'How do I get started?',
      'Send the group name, preferred colors, logo or design idea through the store setup form. Review the artwork before sharing your store link.',
    ],
    [
      'Who collects sizes and payments?',
      'Each buyer chooses a size and pays at checkout. Spirit Hero handles printing, packing and order support.',
    ],
    [
      'How do I find an existing store?',
      'Use Find a store and type at least three consecutive letters of the group name. Up to five matches appear. Ask your organizer for a direct link if you need it.',
    ],
    [
      'Can we run both types of store?',
      'Yes. Launch with a discounted flash sale, then keep the link open for on-demand reorders.',
    ],
    [
      'How do we track orders?',
      'Organizers can review sales, orders and fundraising in the store dashboard.',
    ],
  ],
  'Printing and shipping': [
    [
      'What is the flash sale minimum?',
      'Plan for 36 prints per logo or screen. Ask the team to check designs with multiple placements.',
    ],
    [
      'What if we fall short?',
      'You can extend the sale. If sales still fall short, the organization is billed for the balance of the minimum. Missing the minimum does not qualify for a refund or cancellation.',
    ],
    [
      'How many designs should we start with?',
      'One or two designs make it easier to reach each flash sale minimum. More designs can be offered on demand.',
    ],
    [
      'Do on-demand orders have a minimum?',
      'There is no minimum for on-demand apparel. Each order is made individually.',
    ],
    [
      'Where does a flash sale ship?',
      'One group delivery is free. Orders arrive individually bagged, labeled and sorted. Home delivery and expedited shipping can cost extra.',
    ],
    [
      'How long does a flash sale take?',
      'Allow around two to three weeks for production after closing. Check your deadline with the team before opening.',
    ],
    [
      'What does on-demand delivery cost?',
      'Home delivery is typically $8.95 per order. Check the store checkout for current rates and shipping offers.',
    ],
    [
      'Can we get free samples?',
      'Free samples are unavailable. Ask the team for help choosing a style or checking a size chart.',
    ],
    [
      'Can we get a copy of the artwork?',
      'Ask for a file purchase. A PNG or JPEG costs $50 per logo and a vector AI file costs $100.',
    ],
  ],
  Fundraising: [
    [
      'How much do we keep?',
      'Your group keeps the entire markup you set. For example, $5 added to 100 items raises $500.',
    ],
    [
      'When do we get paid?',
      'Flash sale payouts are processed after closing. On-demand payouts are processed quarterly with a $20 threshold.',
    ],
    ['How are funds sent?', 'Choose a check or an ACH transfer.'],
  ],
  'Bulk orders and graduation': [
    [
      'Do we need a store for a bulk order?',
      'No. Send quantities, sizes, artwork and one delivery address for a quote. One buyer pays for the group.',
    ],
    [
      'What are the bulk minimums?',
      'Plan for 24 screen-printed garments or embroidered items, 48 bottles, 50 pairs of socks, 100 magnets or 100 lanyards.',
    ],
    [
      'What comes with a yard sign?',
      'The $20 price includes design, shipping and a 30-inch metal H-stake. The 18 × 24 inch sign has a weather-resistant finish. Minimum order is 24 signs.',
    ],
    [
      'Can we personalize graduation signs?',
      'Add a name for $5. For a photo design, confirm availability and pricing with our team before offering it.',
    ],
    [
      'Can we reuse last year’s design?',
      'Tell us the previous store name and the changes you need. The team will check the original artwork and confirm what can be reused.',
    ],
    [
      'Can we print student signatures?',
      'Yes. Students sign a template in black marker for a graduation shirt. A printed list of names or a class year is also possible.',
    ],
    [
      'How can I talk to a person?',
      'Call 1-800-239-9948, extension 2, or book a call with a specialist.',
    ],
  ],
};
page(
  'faq',
  'Frequently asked questions',
  'Good <em>questions.</em>',
  'Find answers about your store, shipping, fundraising and group orders.',
  '<div class="tools"><input type="search" id="filter" placeholder="Search questions and answers" aria-label="Search questions"></div><p role="status" id="status"></p>' +
    Object.entries(faq)
      .map(
        ([group, rows]) =>
          '<section class="answers"><h2>' +
          group +
          '</h2>' +
          rows
            .map(([q, a]) => '<details><summary>' + q + '</summary><p>' + a + '</p></details>')
            .join('') +
          '</section>',
      )
      .join('') +
    actions(create, 'Start a store', '../contact/', 'Ask our team'),
  {
    '@type': 'FAQPage',
    mainEntity: Object.values(faq)
      .flat()
      .map(([name, text]) => ({
        '@type': 'Question',
        name,
        acceptedAnswer: { '@type': 'Answer', text },
      })),
  },
);
const split = (art, content) =>
  '<section class="split"><div class="photo">' + art + '</div><div>' + content + '</div></section>';
const photo = (src, alt) => '<img src="../assets/' + src + '.png" alt="' + alt + '">';
const list = (rows) => rows.map(([q, a]) => '<h3>' + q + '</h3><p>' + a + '</p>').join('');
page(
  'our-story',
  'Our story',
  'It started in a <em>living room.</em>',
  'In 2012, Matt volunteered to run spirit wear at his son’s school. Soon the boxes took over the house.',
  split(
    photo('matt', 'Matt, founder of Spirit Hero'),
    '<h2>One PTA dad and a stack of order forms.</h2><p>Matt was matching checks to sizes, counting shirts and still running out of the sizes families needed. Once registration ended, even ordering one more shirt was a challenge.</p><p>So he built a store where parents could order and pay online. His mom helped fold, label and bag the orders. The school raised money, and other groups started asking for stores of their own.</p>',
  ) +
    '<div class="timeline">' +
    list([
      ['2017', 'Spirit Hero became a company in July.'],
      ['2023', 'Year-round stores opened for single-item orders.'],
      ['2025', '100,000 orders fulfilled and over $400,000 back to schools.'],
    ]) +
    '</div><h2>Meet the <em>crew.</em></h2><div class="grid crew">' +
    [
      ['Roan', 'Production Manager'],
      ['Pat', 'Store Setup Specialist'],
      ['Dana', 'Account Executive'],
    ]
      .map(
        ([n, r]) =>
          '<div>' + photo(n.toLowerCase(), n) + '<b>' + n + '</b><small>' + r + '</small></div>',
      )
      .join('') +
    '</div>' +
    actions(
      'https://spirithero.com/pages/the-team',
      'Meet the whole team',
      '../contact/',
      'Talk with us',
    ),
);
page(
  'contact',
  'Contact Spirit Hero',
  'Talk to a <em>real person.</em>',
  'Planning a launch or checking on a delivery? Tell us your group name and include your order number if you have one.',
  split(
    photo('dana', 'Dana, account executive'),
    '<h2>How can we help?</h2><p>' +
      link('tel:+18002399948', '1-800-239-9948') +
      ' · Extension 2</p><p>' +
      link('mailto:support@spirithero.com', 'support@spirithero.com') +
      '</p>' +
      actions(call, 'Book a call', '../faq/', 'Read the FAQ'),
  ),
);
for (const [slug, title, heading, desc, i, rows] of [
  [
    'flash-sales',
    'Group order flash sales',
    'A sale with <em>a finish line.</em>',
    'Collect orders during one window and receive a sorted delivery for pickup.',
    0,
    [
      ['Before opening', 'Choose one or two designs. Plan for 36 prints per logo or screen.'],
      ['At checkout', 'Everyone orders and pays online. One group delivery ships free.'],
      [
        'When the sale closes',
        'We print, label and sort each order. Extend the sale if needed. Your group covers any remaining shortfall.',
      ],
    ],
  ],
  [
    'on-demand',
    'On-demand stores',
    'Open <em>all year.</em>',
    'Give new members and returning shoppers a place to order a single item whenever they need one.',
    2,
    [
      ['After your flash sale', 'Keep your link open for late orders and new designs.'],
      ['One order at a time', 'No apparel minimum. We make each item to order and ship to the buyer.'],
      ['Ongoing fundraising', 'Keep your markup. Payouts are processed quarterly once you reach $20.'],
    ],
  ],
  [
    'yard-signs',
    'Graduation yard signs',
    'A front yard <em>celebration.</em>',
    'Open a sign sale directly. Families order online and your group receives at least 24 signs sorted by name.',
    5,
    [
      ['Class sign · $20', 'An 18 × 24 inch sign, artwork, shipping and a 30-inch H-stake.'],
      ['With a name · $25', 'Give each graduate their own sign.'],
      [
        'Name and photo',
        'Try a photo locally and ask the team to confirm pricing and availability. Mention an earlier store to reuse artwork.',
      ],
    ],
  ],
]) {
  const yard = slug === 'yard-signs';
  page(
    slug,
    title,
    heading,
    desc,
    split(
      visual(items[i]),
      list(rows) +
        actions(
          yard ? signs : create,
          yard ? 'Start a sign sale' : 'Create a free store',
          yard ? '../#yard-signs' : '../' + (i ? 'flash-sales' : 'on-demand') + '/',
          yard ? 'Preview a design' : i ? 'Explore flash sales' : 'Explore on-demand stores',
        ),
    ) +
      (yard
        ? '<h2>Out on <em>the lawn.</em></h2><div class="grid crew">' +
          ['graduate', 'kindergarten', 'class']
            .map((n) => photo(n, 'Completed graduation yard sign in a front yard'))
            .join('') +
          '</div>' +
          actions('../graduation/', 'Graduation collection', '../contact/', 'Ask about photos')
        : '<h2>Want <em>both?</em></h2><p>Start with a flash sale, then keep the store open for on-demand orders. Ask for both when you request setup.</p>' +
          actions(create, 'Start with both', '../#fundraising', 'Estimate fundraising')),
  );
}
page(
  'graduation',
  'Graduation collection',
  'One class. <em>Two keepsakes.</em>',
  'Celebrate with a yard sign and a class shirt. Choose names, signatures or a shared class year. Sign and apparel minimums apply separately.',
  tiles(items.slice(4, 6)) +
    actions(
      signs,
      'Start a sign sale',
      'https://spirithero.com/collections/graduation',
      'See shirt designs',
    ),
);
page(
  'help-me-choose',
  'Help me choose',
  'Which option <em>fits?</em>',
  'Choose who pays and how you want orders delivered. You can combine a flash sale with year-round ordering.',
  '<form id="guide"><fieldset><legend>Who pays?</legend><label><input type="radio" name="payer" value="one"> One buyer for the group</label><label><input type="radio" name="payer" value="each" checked> Each shopper</label></fieldset><fieldset id="delivery"><legend>How should orders arrive?</legend><label><input type="radio" name="ship" value="together"> One sorted delivery</label><label><input type="radio" name="ship" value="home"> Shipped to each home</label><label><input type="radio" name="ship" value="both" checked> Group pickup first, home delivery later</label></fieldset><div id="recommend" aria-live="polite"></div></form>' +
    actions(signs, 'Start a yard sign sale', '../contact/', 'Ask a specialist'),
);
page(
  'bulk-orders',
  'Bulk orders',
  'One order, <em>one delivery.</em>',
  'Already know your quantities? Prepare a quote request for the team. We’ll confirm the price, artwork and delivery date with you.',
  '<form id="quote"><label>Product<select name="item">' +
    items
      .map(
        ([id, name, , , , , min]) =>
          '<option data-min="' + (min || 0) + '" value="' + id + '">' + name + '</option>',
      )
      .join('') +
    '<option value="apparel" data-min="24">Printed apparel</option><option value="other">Other or multiple products</option></select></label><label>Quantity<input required name="quantity" min="1" max="100000" type="number" value="48"></label><small id="minimum" role="status"></small><label>Group name<input required name="group" maxlength="100"></label><label>Sizes, colors and artwork instructions<textarea name="details" maxlength="500" placeholder="Include a share link or attach artwork in your email"></textarea></label><label>Delivery city and ZIP<input required name="location" maxlength="120"></label><label>Needed by<input type="date" name="deadline"></label><button class="action">Prepare quote request →</button><div id="draft" hidden><label>Review your request<textarea readonly rows="8"></textarea></label><p>Attach artwork in your email app and send to support@spirithero.com. You can also copy the text above.</p><a class="action">Open email app ↗</a></div></form>' +
    actions(bulk, 'All bulk styles', '../contact/', 'Talk to the team'),
);
fs.writeFileSync(
  'sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    ['', ...pages.map((p) => p + '/')]
      .map((p) => '<url><loc>https://spirithero.com/' + p + '</loc></url>')
      .join('') +
    '</urlset>',
);
