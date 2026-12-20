// Keep the visible score and the planner's accessible estimate in sync.
(() => {
  const flips = one('#flips');
  const applyEstimate = one('#fund-plan');
  const planLimit = one('#plan-limit');
  function updateScore() {
    one('#total').hidden = byGoal;
    const n = byGoal
      ? goal.validity.valid
        ? Math.ceil(goal.valueAsNumber / markup.valueAsNumber)
        : null
      : volume.valueAsNumber * markup.valueAsNumber;
    const count = byGoal ? n : volume.valueAsNumber;
    applyEstimate.disabled = !count || count > 100000;
    planLimit.hidden = count === null || !applyEstimate.disabled;
    planLimit.textContent =
      count > 100000
        ? 'Contact us to plan more than 100,000 items.'
        : 'Select at least one item to plan a sale.';
    applyEstimate.onclick = () => {
      project.amount = count;
      project.raise = true;
      project.method = 'individual';
      if (project.kind === 'signs') project.kind = 'apparel';
      one('#return-plan').hidden = true;
      navigate('plan');
    };
    one('#score-label').textContent = byGoal ? 'Items to sell' : 'Estimated proceeds';
    one('#sum-caption').textContent = byGoal
      ? n === null
        ? 'Enter a goal'
        : usd.format(markup.valueAsNumber) + ' per item toward ' + usd.format(goal.valueAsNumber)
      : volume.valueAsNumber.toLocaleString('en-US') +
        (volume.value === '1' ? ' item × ' : ' items × ') +
        usd.format(markup.valueAsNumber);
    const digits = (byGoal ? '#' : '$') + (n ?? '–');
    flips.classList.toggle('long', digits.length > 5);
    flips.classList.toggle('extra', digits.length > 7);
    while (flips.children.length > digits.length) flips.lastChild.remove();
    Array.from(digits).forEach((str, i) => {
      const card = flips.children[i] || flips.appendChild(document.createElement('span'));
      if (card.textContent === str) return;
      card.textContent = str;
      if (!reducedMotion.matches && i > 0) {
        card.getAnimations().forEach((a) => a.cancel());
        card.animate([{ transform: 'rotateX(-63deg)' }, { transform: 'rotateX(0deg)' }], {
          duration: 270,
          easing: 'ease-out',
        });
      }
    });
  }
  document.addEventListener('fundchange', updateScore);
  updateScore();

  const kind = one('#bulk-product'),
    amount = one('#bulk-count');
  const crate = one('.crate');
  const packingOrder = {
    apparel: ['tote', 'cap', 'tee', 'hoodie'],
    hat: ['hoodie', 'tote', 'tee', 'cap'],
    tote: ['cap', 'tee', 'hoodie', 'tote'],
  };
  function pack(kind) {
    const order = packingOrder[kind] || ['tee', 'hoodie', 'cap', kind];
    crate.dataset.product = kind;
    all('.stock').forEach((node, i) => {
      node.className = 'stock ' + order[i];
      if (!reducedMotion.matches && node.animate) {
        node
          .getAnimations()
          .filter((a) => a.id === 'pack')
          .forEach((a) => a.cancel());
        node.animate(
          [
            { transform: 'translateY(16%) scale(.82)', opacity: 0.1 },
            { transform: 'translateY(-3%) scale(1.03)', opacity: 1, offset: 0.75 },
            { transform: 'none', opacity: 1 },
          ],
          {
            duration: 480,
            delay: i * 55,
            easing: 'cubic-bezier(.2,.7,.3,1)',
            fill: 'backwards',
            id: 'pack',
          },
        );
      }
    });
  }
  function orderLabel() {
    if (crate.dataset.product !== kind.value) pack(kind.value);
    const [name, min] = ranges[kind.value];
    const valid = amount.validity.valid;
    one('#box-label').textContent =
      (valid ? amount.valueAsNumber.toLocaleString('en-US') + ' × ' : '') + name;
    one('#bulk-min').textContent = !valid
      ? 'Enter a quantity from 1 to 100,000.'
      : !min
        ? 'Our team will confirm the minimum for this item.'
        : amount.valueAsNumber < min
          ? 'Minimum ' + min + '. We’ll help you explore smaller orders.'
          : 'Minimum ' + min + (kind.value === 'socks' ? ' pairs' : ' items');
  }
  one('#bulk-start').addEventListener('input', orderLabel);
  orderLabel();
  one('#bulk-start').onsubmit = (e) => {
    e.preventDefault();
    project.kind = kind.value;
    project.amount = amount.valueAsNumber;
    const id = { hat: 'cap', signs: 'grad-signs' }[kind.value] || kind.value;
    location.href = 'bulk-orders/?item=' + id + '&qty=' + amount.valueAsNumber + '#quote';
  };
  function choose(group, b) {
    all(group).forEach((el) => el.setAttribute('aria-pressed', String(el === b)));
  }
  for (const b of all('[data-personal]'))
    b.onclick = () => {
      choose('[data-personal]', b);
      const personal = b.dataset.personal !== 'no';
      one('.grad-name').hidden = !personal;
      one('.grad-greeting').hidden = personal;
      one('.sign-form').classList.toggle('class-only', !personal);
      if (personal) fitSign();
      animateOnce('.board', [
        { translate: '0 10px', scale: 0.97 },
        { translate: '0 0', scale: 1 },
      ]);
    };
  let start;
  const note = one('.postcard');
  note.addEventListener(
    'touchstart',
    (e) => {
      start = e.touches[0];
    },
    { passive: true },
  );
  note.addEventListener(
    'touchend',
    (e) => {
      if (!start) return;
      const end = e.changedTouches[0],
        dx = end.clientX - start.clientX;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.5)
        all('.reviews button')[dx > 0 ? 0 : 1].click();
      start = null;
    },
    { passive: true },
  );
  for (const b of all('[data-topic]'))
    b.onclick = () => {
      choose('[data-topic]', b);
      let first = true;
      for (const answer of all('.answers details')) {
        answer.hidden = b.dataset.topic !== 'all' && answer.dataset.subject !== b.dataset.topic;
        answer.open = !answer.hidden && first;
        if (!answer.hidden) first = false;
      }
      animateOnce('.answers details:not([hidden])', [
        { translate: '0 8px', opacity: 0.75 },
        { translate: '0', opacity: 1 },
      ]);
    };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          if (reducedMotion.matches) continue;
          target.animate(
            [
              { translate: '0 26px', rotate: '-4deg', scale: 0.94 },
              { translate: '0 -4px', rotate: '1deg', scale: 1.01, offset: 0.7 },
              { translate: '0 0', rotate: '0deg', scale: 1 },
            ],
            { duration: 750, easing: 'cubic-bezier(.22,.7,.3,1)' },
          );
        }
      },
      { threshold: 0.22 },
    );
    for (const item of all('.postcard')) observer.observe(item);
  }
})();
