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
     <p>Tell us about your group. Our team designs the gear and builds the store. You approve the artwork before we open it.</p>
     <label for="group-name">Group name (optional)</label>
     <input type="text" id="group-name" maxlength="48" placeholder="Your team, school or business" autocomplete="organization" />
     <button class="btn" data-view="setup">Schedule a setup call ${arrow}</button>
     <a class="text-link" id="start-email">Request setup by email ↗</a>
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
      'Could we discuss artwork, products and a launch date?',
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
for (const button of all('[data-phase]')) {
  button.onclick = () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    const phase = button.dataset.phase;
    const ongoing = phase === 'ongoing';
    all('[data-phase]').forEach((b) => b.setAttribute('aria-pressed', b === button));
    one('#sale').hidden = ongoing;
    one('#ongoing').hidden = !ongoing;
    one('.dispatch').dataset.state = phase;
    one('.carrier').textContent = ongoing ? 'Ship to home' : 'Group pickup';
    one('.stamp').innerHTML = ongoing ? 'Made to<br/>order' : 'Sorted<br/>&amp; bagged';
    animateOnce('.packing', [
      { translate: '0 18%', rotate: '-13deg', opacity: 0.1 },
      { translate: '0', rotate: '0deg', opacity: 1 },
    ]);
    animateOnce('.stamp', [
      { scale: 1.75, opacity: 0 },
      { scale: 0.94, opacity: 1, offset: 0.7 },
      { scale: 1 },
    ]);
    animateOnce('#' + phase, [
      { translate: '0 8px', opacity: 0.4 },
      { translate: '0', opacity: 1 },
    ]);
  };
}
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
