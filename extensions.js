(() => {
  const toggle = one('#products-open'),
    panel = one('#product-menu');
  function show(state) {
    toggle.setAttribute('aria-expanded', String(state));
    panel.hidden = !state;
  }
  toggle.onclick = (e) => {
    e.stopPropagation();
    closeMore();
    show(panel.hidden);
  };
  for (const name of ['click', 'focusin'])
    document.addEventListener(name, (e) => {
      if (!toggle.contains(e.target) && !panel.contains(e.target)) show(false);
    });
  panel.onclick = () => show(false);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) {
      show(false);
      toggle.focus();
    }
  });
  function finder() {
    if (location.hash === '#find-store' && !one('#finder').open) one('[data-search]').click();
  }
  window.addEventListener('hashchange', finder);
  finder();
  const shot = one('#headshot'),
    tools = one('#photo-tools'),
    start = one('#sign-start'),
    form = start.href;
  function setPhoto() {
    const active = one('[data-personal="photo"]').getAttribute('aria-pressed') === 'true';
    tools.hidden = !active;
    shot.hidden = !active || !shot.hasAttribute('src');
    one('.frame').classList.toggle('has-photo', !shot.hidden);
    start.href = active
      ? 'mailto:support@spirithero.com?subject=Name%20and%20photo%20yard%20signs&body=Please%20confirm%20pricing%20and%20availability%20for%20a%20photo%20sign%20sale.'
      : form;
    start.textContent = active ? 'Ask about photo signs ↗' : 'Start a sign sale ↗';
  }
  for (const el of all('[data-personal]')) el.addEventListener('click', setPhoto);
  one('#portrait').onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const src = URL.createObjectURL(file);
    const preview = new Image();
    preview.src = src;
    try {
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 10000000)
        throw Error();
      await preview.decode();
      if (shot.src) URL.revokeObjectURL(shot.src);
      shot.src = src;
      tools.querySelector('small').textContent =
        'Local preview only. Ask our team about photo pricing and availability.';
    } catch {
      URL.revokeObjectURL(src);
      tools.querySelector('small').textContent = 'Choose a JPG, PNG or WebP under 10 MB.';
    }
    setPhoto();
  };
})();

all('.hero .gold svg').forEach((star, i) => star.style.setProperty('--order', i));
if ('IntersectionObserver' in window && Element.prototype.animate) {
  const scoreObserver = new IntersectionObserver(
    (entries) => {
      if (!entries[0].isIntersecting) return;
      scoreObserver.disconnect();
      if (reducedMotion.matches) return;
      all('#flips span:not(:first-child)').forEach((digit, i) =>
        digit.animate(
          [
            { transform: 'perspective(350px) rotateX(-90deg)', opacity: 0 },
            { transform: 'perspective(350px) rotateX(15deg)', opacity: 1, offset: 0.68 },
            { transform: 'perspective(350px) rotateX(0)' },
          ],
          { duration: 590, delay: i * 105, fill: 'backwards', easing: 'ease-out' },
        ),
      );
    },
    { threshold: 0.6 },
  );
  scoreObserver.observe(one('#flips'));
}
