// Store setup is handled by the team. Preview and planning tools are optional.
pages.create = () => {
  project.method = 'individual';
  panel(
    'Create your free store.',
    'Store setup',
    `
   <div class="opening">
   <div class="studio-art">${miniStore()}</div>
   <div class="opening-copy">
     <p>Book a call or send us your group name by email. We’ll put together designs for you to approve before your store opens.</p>
     <label for="group-name">Group name (optional)</label>
     <input type="text" id="group-name" maxlength="48" placeholder="Your team, school or business" autocomplete="organization" />
     <button class="btn" data-view="setup">Book a setup call ${arrow}</button>
     <a class="text-link" id="start-email">Start by email ↗</a>
     <small>Opens a draft in your email app. You can attach your logo there.</small>
   </div>
   </div>
   <div class="more-options"><button class="under" data-view="studio">Preview your logo</button><button class="under" data-view="plan">Plan an order</button></div>`,
  );
  const input = one('#group-name');
  input.value = project.name;
  input.oninput = () => {
    project.name = input.value.trim();
    showCustomer();
    renderPreview();
    const message = [
      'Hello Spirit Hero,',
      '',
      'I’d like to set up a free online merch store' +
        (project.name ? ' for ' + project.name : '') +
        '.',
      'I’d like to start with a flash sale and keep the same store open for on-demand orders afterward. Could we discuss artwork, products and a launch date?',
      '',
      'Thank you!',
    ].join('\n');
    one('#start-email').href =
      'mailto:support@spirithero.com?subject=Free%20store%20setup&body=' + encodeURIComponent(message);
  };
  input.oninput();
};
pages.setup = () => {
  service(true);
  one('#view-title').textContent = 'Schedule your setup call.';
  one('#screen .kicker').textContent = 'Free store setup';
  one('#screen .line-actions').insertAdjacentHTML(
    'beforeend',
    '<button class="under" data-view="create">Back to setup</button>',
  );
};
function animateOnce(selector, frames) {
  if (reducedMotion.matches) return;
  all(selector).forEach((el, i) =>
    el.animate(frames, {
      duration: 480,
      delay: 45 * i,
      easing: 'cubic-bezier(.2,.75,.2,1)',
      fill: 'backwards',
    }),
  );
}
pages.repeat = () => {
  project.method = 'repeat';
  pages.plan();
};
// Capture the outgoing card before the review text changes.
const deck = one('.notes');
one('.reviews').addEventListener(
  'click',
  (e) => {
    const button = e.target.closest('button');
    if (!button || reducedMotion.matches || !deck.animate) return;
    const card = one('.postcard:not(.outgoing)');
    const outgoing = card.cloneNode(true);
    outgoing.removeAttribute('aria-live');
    outgoing.setAttribute('aria-hidden', 'true');
    outgoing.classList.add('outgoing');
    deck.querySelector('.outgoing')?.remove();
    const dir = button === one('.reviews button') ? 1 : -1;
    outgoing.style.cssText =
      'position:absolute;inset:' +
      card.offsetTop +
      'px auto auto ' +
      card.offsetLeft +
      'px;width:' +
      card.offsetWidth +
      'px;height:' +
      card.offsetHeight +
      'px;z-index:3;pointer-events:none;';
    card.after(outgoing);
    outgoing.animate(
      [
        { transform: 'none', opacity: 1 },
        {
          transform: 'translate(' + dir * 14 + '%,-10%) rotate(' + dir * 10 + 'deg)',
          opacity: 0.9,
          offset: 0.5,
        },
        { transform: 'translate(' + dir * 22 + '%,6%) rotate(' + dir * 18 + 'deg)', opacity: 0 },
      ],
      { duration: 460, easing: 'ease-in', fill: 'forwards' },
    ).onfinish = () => outgoing.remove();
    card.animate(
      [
        { scale: 0.91, rotate: -dir * 5 + 'deg' },
        { scale: 1, rotate: '0deg' },
      ],
      { duration: 600, easing: 'cubic-bezier(.2,.75,.2,1)' },
    );
  },
  true,
);
one('#grad').addEventListener('change', () =>
  animateOnce('.board', [{ rotate: '0deg' }, { rotate: '2.5deg' }, { rotate: '0deg' }]),
);
for (const el of all('[data-sign]'))
  el.addEventListener('click', () => animateOnce('.board', [{ scale: 0.96 }, { scale: 1 }]));
// Add depth only on devices that have a fine pointer. No page-wide render loop.
const fine = matchMedia('(hover:hover) and (pointer:fine)');
function parallax(el, options) {
  const [propX, propY, extent, unit] = options;
  const draw = (x, y) => {
    el.style.setProperty(propX, x * extent + unit);
    el.style.setProperty(propY, y * extent + unit);
  };
  el.addEventListener(
    'pointermove',
    (e) => {
      if (!fine.matches || reducedMotion.matches) return;
      const r = el.getBoundingClientRect();
      draw((2 * (e.clientX - r.left)) / r.width - 1, 1 - (2 * (e.clientY - r.top)) / r.height);
    },
    { passive: true },
  );
  el.addEventListener('pointerleave', () => draw(0, 0));
}
parallax(one('.hero'), ['--offset-x', '--offset-y', 11, 'px']);
for (const card of products) parallax(card, ['--tilt-x', '--tilt-y', 13, 'deg']);
