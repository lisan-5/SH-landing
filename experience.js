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
for (const el of all('.flight')) {
  el.onclick = () => {
    useSample(el.dataset.pick);
    one('[data-group=all]').click();
    one('#products').scrollIntoView({ block: 'center' });
    const option = one('.store [data-look=' + el.dataset.pick + ']');
    option.focus({ preventScroll: true });
    one('#update').textContent = collection[el.dataset.pick][0] + ' applied to all items';
    animateOnce('.shelf .piece', [
      { scale: 0.89, opacity: 0.5 },
      { scale: 1, opacity: 1 },
    ]);
  };
}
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
for (const b of all('.reviews button'))
  b.addEventListener('click', () =>
    animateOnce('blockquote,figcaption', [
      { opacity: 0, translate: (b === one('.reviews button') ? '-' : '') + '20px 0' },
      { opacity: 1, translate: '0' },
    ]),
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
