/* Each scene follows the natural scroll position. No timers, wheel handlers or scroll snapping. */
(() => {
  const root = document.documentElement;
  const wrap = one('.sequence');
  const stage = one('.stage');
  const steps = all('.steps li');
  const clamp = (n) => Math.max(0, Math.min(1, n));
  const range = (v, a, b) => clamp((v - a) / (b - a));
  const trim = document.createElement('div');
  trim.className = 'trim';
  trim.setAttribute('aria-hidden', 'true');
  const thread =
    '<svg viewBox="0 0 32 32">' +
    Array.from(
      { length: 6 },
      (_, i) => '<ellipse cx="16" cy="8" rx="3" ry="8" transform="rotate(' + 60 * i + ' 16 16)"/>',
    ).join('') +
    '</svg>';
  const words = ['Hoodies', 'Team tees', 'Caps', 'Totes', 'Yard signs', 'Custom socks'];
  const line =
    '<span>' + words.map((s, i) => (i % 2 ? '<em>' + s + '</em>' : s) + thread).join('') + '</span>';
  trim.innerHTML = '<div class="trim-band"><div class="trim-track">' + line.repeat(5) + '</div></div>';
  one('main>.numbers').after(trim);
  if (!Element.prototype.animate || !window.ResizeObserver || !window.IntersectionObserver) return;
  let stop = () => {};
  function start() {
    stop();
    if (reducedMotion.matches) return;
    root.classList.add('choreography');
    const animations = [],
      scenes = [];
    // Seek paused keyframes so reversing the scroll also reverses the story.
    function track(target, frames) {
      const node = typeof target === 'string' ? one(target) : target;
      const animation = node.animate(frames, { duration: 1000, fill: 'both' });
      animation.pause();
      animations.push(animation);
      let last = -1;
      return (fraction, from = 0, to = 1) => {
        const t = Math.round(range(fraction, from, to) * 1000);
        if (last !== t) {
          animation.currentTime = t;
          last = t;
        }
      };
    }
    function scene(selector, draw) {
      scenes.push({ el: one(selector), draw });
    }
    const bloom = track('.flight.bloom', [
      { transform: 'translate(0,0) rotate(0deg)' },
      { transform: 'translate(-17%,22%) rotate(-29deg)' },
      { transform: 'translate(15%,50%) rotate(-85deg)' },
    ]);
    const shoe = track('.flight.sneaker', [
      { transform: 'translate(0,0) rotate(0deg)' },
      { transform: 'translate(12%,25%) rotate(9deg)' },
      { transform: 'translate(-26%,65%) rotate(-21deg)' },
    ]);
    const threads = all('.embroidery path').map((el) =>
      track(el, [{ strokeDashoffset: '0px' }, { strokeDashoffset: '-160px' }]),
    );
    const pitch = track('.pitch', [
      { translate: '0 0', scale: 1 },
      { translate: '0 12%', scale: 0.93 },
    ]);
    const shop = track('.hero .store', [
      { transform: 'perspective(1450px) rotateX(5deg) scale(.971)' },
      { transform: 'perspective(1450px) rotateX(0deg) scale(1)' },
    ]);
    scene('.hero', (top, h, v) => {
      const p = -top / Math.min(v * 0.68, 620);
      bloom(p);
      shoe(p);
      pitch(p);
      threads.forEach((fn) => fn(p));
      shop(p, 0, 0.75);
    });
    const ribbon = track('.trim-track', [
      { transform: 'translateX(-1%)' },
      { transform: 'translateX(-13%)' },
    ]);
    scene('.trim', (top, h, v) => ribbon((v - top) / (v + h)));

    const proof = track('.proof', [
      { translate: '100% 106%', rotate: '-26deg', scale: 0.84 },
      { translate: '98% -3%', rotate: '15deg', scale: 1.12, offset: 0.39 },
      { translate: '94% 0%', rotate: '8deg', scale: 1.09, offset: 0.71 },
      { translate: '-3% 0%', rotate: '-4deg', scale: 1, offset: 0.93 },
      { translate: '0% 0%', rotate: '0deg', scale: 1 },
    ]);
    const swatches = all('.proof i').map((el) =>
      track(el, [{ scale: 0 }, { scale: 1.25 }, { scale: 1 }]),
    );
    const phone = track('.handset', [
      { translate: '40% 130%', rotate: '16deg', scale: 0.87 },
      { translate: '0% -2%', rotate: '5deg', scale: 1.045, offset: 0.82 },
      { translate: '0% 0%', rotate: '0deg', scale: 1 },
    ]);
    const garment = track('.handset .piece', [
      { scale: 0.52, rotate: '-12deg' },
      { scale: 1.08, rotate: '3deg' },
      { scale: 1, rotate: '0deg' },
    ]);
    const size = track('.sizes b', [
      { scale: 1, color: '#26172f', backgroundColor: '#fffefa' },
      { scale: 1.45, color: '#fff', backgroundColor: '#64229b' },
      { scale: 1, color: '#fff', backgroundColor: '#64229b' },
    ]);
    const bag = track('.handset .bag', [
      { scale: 1, backgroundColor: '#25172f' },
      { scale: 0.88, backgroundColor: '#25172f' },
      { scale: 1, backgroundColor: '#14604a' },
    ]);
    const add = track('.bag span', [
      { translate: '0 0', opacity: 1 },
      { translate: '0 -150%', opacity: 0 },
    ]);
    const added = track('.bag span+span', [
      { translate: '0 150%', opacity: 0 },
      { translate: '0 0', opacity: 1 },
    ]);
    const box = track('.bench .parcel', [
      { translate: '215% 65%', rotate: '32deg', scale: 1.16 },
      { translate: '-4% -3%', rotate: '-5deg', scale: 1.04, offset: 0.82 },
      { translate: '0% 0%', rotate: '0deg', scale: 1 },
    ]);
    const tape = track('.parcel .tape', [{ scale: '0 1' }, { scale: '1 1' }]);
    const label = track('.parcel .ticket', [
      { scale: 1.65, rotate: '-29deg', opacity: 0 },
      { scale: 0.94, rotate: '3deg', opacity: 1, offset: 0.78 },
      { scale: 1, rotate: '0deg', opacity: 1 },
    ]);
    let pinned = false,
      sticky = 0,
      travel = 0;
    scene('.sequence', (top, h, v) => {
      const p = pinned
        ? top > sticky
          ? (-0.54 * (top - sticky)) / (v - sticky)
          : (sticky - top) / travel
        : -0.54 + (1.58 * (v - top)) / Math.min(v * 0.82, benchHeight + v * 0.22);
      proof(p, -0.54, 0.18);
      swatches.forEach((fn, i) => fn(p, -0.31 + i * 0.045, -0.2 + i * 0.045));
      phone(p, 0.01, 0.29);
      garment(p, 0.18, 0.36);
      size(p, 0.3, 0.42);
      bag(p, 0.39, 0.54);
      add(p, 0.435, 0.49);
      added(p, 0.46, 0.53);
      box(p, 0.48, 0.79);
      tape(p, 0.7, 0.82);
      label(p, 0.78, 0.96);
      const progress = clamp((p + 0.15) / 1.11) * 3;
      steps.forEach((step, i) => {
        const done = clamp(progress - i).toFixed(3);
        if (step.style.getPropertyValue('--done') !== done) step.style.setProperty('--done', done);
        step.classList.toggle('lit', p > -0.4 && p < 1.12 && i === Math.min(2, Math.floor(progress)));
      });
    });
    const slips = all('.slip span').map((el) =>
      track(el, [
        { translate: '-95% 50%', rotate: '-34deg' },
        { translate: '7% -3%', rotate: '7deg', offset: 0.82 },
        { translate: '0% 0%', rotate: '0deg' },
      ]),
    );
    const packing = track('.dispatch .packing', [
      { transform: 'translate(-15%,115%) rotate(18deg)' },
      { transform: 'translate(0%,-3%) rotate(2deg)', offset: 0.86 },
      { transform: 'none' },
    ]);
    const stamp = track('.dispatch .stamp', [
      { transform: 'rotate(-28deg) scale(2.4)', opacity: 0 },
      { transform: 'rotate(4deg) scale(.87)', opacity: 1, offset: 0.72 },
      { transform: 'none', opacity: 1 },
    ]);
    scene('.dispatch', (top, h, v) => {
      const p = (v - top) / Math.min(v * 0.78, h * 0.94);
      slips.forEach((fn, i) => fn(p, i * 0.07, 0.57 + i * 0.07));
      packing(p, 0.08, 0.78);
      stamp(p, 0.7, 0.99);
    });
    const receipt = track('.fund .receipt', [
      { transform: 'perspective(1000px) rotateX(-22deg) rotateZ(8deg) translateY(24%) scale(.87)' },
      {
        transform: 'perspective(1000px) rotateX(2deg) rotateZ(-1deg) translateY(-1%) scale(1)',
        offset: 0.87,
      },
      { transform: 'none' },
    ]);
    scene('.fund .receipt', (top, h, v) => receipt(v - top, 0, Math.min(v * 0.54, h * 0.82)));
    const bulk = track('.bulk>img', [
      { clipPath: 'inset(15% 31% 15% 31% round 36%)', scale: 1.09 },
      { clipPath: 'inset(0% 0% 0% 0% round 0%)', scale: 1 },
    ]);
    scene('.bulk>img', (top, h, v) => bulk(v - top, 0, Math.min(v * 0.63, h * 0.89)));
    const sign = ['.yard .board', '.yard .stakes'].map((selector) =>
      track(selector, [
        { translate: '0 152%', rotate: '11deg' },
        { translate: '0 -6%', rotate: '-3deg', offset: 0.76 },
        { translate: '0 2%', rotate: '1deg', offset: 0.92 },
        { translate: '0 0', rotate: '0deg' },
      ]),
    );
    scene('.yard', (top, h, v) => sign.forEach((fn) => fn(v - top, 0, Math.min(v * 0.72, h * 0.94))));
    const curtain = track('.end', [
      { clipPath: 'inset(0% 26% 0% 26% round 130px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 0px)' },
    ]);
    scene('.end', (top, h, v) => curtain(v - top, 0, Math.min(v * 0.52, h * 0.68)));
    const logo = track('.footer-mark img', [
      { translate: '0 109%', rotate: '4deg' },
      { translate: '0 -3%', rotate: '-.3deg', offset: 0.88 },
      { translate: '0 0', rotate: '0deg' },
    ]);
    scene('.footer-mark', (top, h, v) => logo(v - top, 0, h));

    // Text enters once per pass. Never hide it if the reader jumps to an anchor.
    const groups = new Map();
    const reveals = new Set();
    const play = (el, frames, duration, delay) => {
      const animation = el.animate(frames, {
        duration,
        delay,
        easing: 'cubic-bezier(.17,.78,.24,1)',
        fill: 'backwards',
      });
      reveals.add(animation);
      animation.onfinish = () => reveals.delete(animation);
    };
    // Animate only the final digits. The complete accessible value never changes.
    for (const amount of all('main>.numbers b')) {
      if (amount.firstElementChild) continue;
      const text = amount.textContent;
      const reel = document.createElement('span');
      reel.className = 'reel';
      reel.setAttribute('aria-hidden', 'true');
      for (const c of text) {
        const digit = document.createElement('span');
        digit.textContent = c;
        reel.append(digit);
      }
      const label = document.createElement('span');
      label.style.cssText =
        'position:absolute;clip-path:inset(50%);height:1px;width:1px;overflow:hidden;';
      label.textContent = text;
      amount.replaceChildren(label, reel);
    }
    const show = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target;
          if (!entry.isIntersecting || entry.boundingClientRect.top < 0) continue;
          groups.get(el).forEach((child, i) => {
            if (child.matches('.numbers > div')) {
              child.querySelectorAll('.reel > span').forEach((digit, j) => {
                play(
                  digit,
                  [{ translate: '0 110%' }, { translate: '0 -6%', offset: 0.74 }, { translate: '0 0' }],
                  740,
                  80 * i + 48 * j,
                );
              });
            } else if (child.matches('.gold svg')) {
              play(
                child,
                [
                  { scale: 0.12, rotate: '-60deg' },
                  { scale: 1.36, rotate: '10deg', offset: 0.56 },
                  { scale: 1, rotate: '0deg' },
                ],
                650,
                85 * i,
              );
            } else {
              play(
                child,
                [
                  { opacity: 0.05, translate: '0 50px' },
                  { opacity: 1, translate: '0 0' },
                ],
                770,
                Math.min(95 * i, 335),
              );
            }
          });
        }
      },
      { rootMargin: '0px 0px -3% 0px' },
    );
    function reveal(parent, selector) {
      const el = one(parent);
      groups.set(el, [...el.querySelectorAll(selector)]);
      show.observe(el);
    }
    reveal('main>.numbers', ':scope > *');
    reveal('.process>.center', ':scope > *');
    for (const selector of [
      '.season-copy',
      '.fund .columns>div:first-child',
      '.bulk>div',
      '.signs>div:first-child',
      '.faq>div:first-child',
      '.end',
    ]) {
      reveal(selector, ':scope > :is(.kicker,h2,p,.actions,.switch,.text-link)');
    }
    reveal('.testimonial .wrap', '.gold svg, [aria-live], .reviews');
    reveal('footer.wrap', ':scope > div:not(.legal)');
    for (const el of all('.faq details')) {
      groups.set(el, [el]);
      show.observe(el);
    }
    const bench = one('.bench');
    let benchHeight,
      frame = 0,
      dirty = true,
      viewport;
    // Use layout coordinates, independent of the transforms being animated.
    function measure() {
      viewport = window.innerHeight;
      benchHeight = bench.offsetHeight;
      sticky = parseFloat(getComputedStyle(stage).top);
      pinned = stage.offsetHeight + sticky + 16 <= viewport;
      wrap.toggleAttribute('data-pin', pinned);
      travel = wrap.offsetHeight - stage.offsetHeight;
      for (const s of scenes) {
        let y = 0;
        for (let el = s.el; el; el = el.offsetParent) y += el.offsetTop;
        s.y = y;
        s.height = s.el.offsetHeight;
      }
      dirty = false;
    }
    // Ease short wheel notches without delaying actual page movement or anchor jumps.
    let y, previous;
    function render(now = performance.now()) {
      frame = 0;
      if (dirty) {
        measure();
        y = window.scrollY;
      }
      const delta = window.scrollY - y;
      const dt = Math.max(12, Math.min(45, now - previous || 16));
      previous = now;
      if (Math.abs(delta) < 0.65 || Math.abs(delta) > viewport * 0.5) y = window.scrollY;
      else {
        y += delta * (1 - Math.exp(-dt / 64));
        schedule();
      }
      for (const s of scenes) {
        const top = s.y - y;
        const side = top > viewport + 80 ? 1 : top + s.height < -80 ? -1 : 0;
        if (!side || s.side !== side) s.draw(top, s.height, viewport);
        s.side = side;
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(render);
    }
    function resize() {
      dirty = true;
      schedule();
    }
    const sizes = new ResizeObserver(resize);
    [document.body, stage, ...all('main>*')].forEach((el) => sizes.observe(el));
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', resize);
    window.addEventListener('pageshow', resize);
    render();
    stop = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pageshow', resize);
      sizes.disconnect();
      show.disconnect();
      for (const animation of [...animations, ...reveals]) animation.cancel();
      steps.forEach((el) => {
        el.style.removeProperty('--done');
        el.classList.remove('lit');
      });
      root.classList.remove('choreography');
      wrap.removeAttribute('data-pin');
    };
  }
  reducedMotion.addEventListener('change', start);
  start();
})();
