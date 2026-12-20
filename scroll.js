/* Each scene follows the natural scroll position. No timers, wheel handlers or scroll snapping. */
(() => {
  const root = document.documentElement;
  const wrap = one('.sequence');
  const stage = one('.stage');
  const steps = all('.steps li');
  const clamp = (n) => Math.max(0, Math.min(1, n));
  const range = (v, a, b) => clamp((v - a) / (b - a));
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
    const campaign = track('.campaign', [
      { transform: 'scale(1.005) translateY(0)' },
      { transform: 'scale(1.14) translateY(5%)' },
    ]);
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
      campaign(p);
      pitch(p);
      shop(p, 0, 0.75);
    });

    // Stagger the products in the window as the store lifts into view.
    const items = all('.hero .shelf .piece').map((piece, i) =>
      track(piece, [
        { translate: '0 ' + [11, 17, 13, 18][i] + '%', rotate: [-7, 8, -6, 6][i] + 'deg', scale: 0.84 },
        { translate: '0 -1%', rotate: '0deg', scale: 1.01, offset: 0.84 },
        { translate: '0 0', rotate: '0deg', scale: 1 },
      ]),
    );
    scene('.hero .shelf', (top, h, v) => {
      const depth = v - top;
      items.forEach((fn, i) =>
        fn(depth, Math.min(h * 0.11, v * 0.06) * i, Math.min(v * 0.57, h * 0.86) + i * 18),
      );
    });
    const portrait = track('.origin img', [
      { rotate: '-12deg', scale: 0.76, translate: '0 10%' },
      { rotate: '2deg', scale: 1.035, translate: '0 0', offset: 0.78 },
      { rotate: '0deg', scale: 1, translate: '0 0' },
    ]);
    const copy = all('.origin > div > *').map((el) =>
      track(el, [
        { opacity: 0, translate: '0 26px' },
        { opacity: 1, translate: '0 0' },
      ]),
    );
    scene('.origin', (top, h, v) => {
      const p = (v - top) / Math.min(h, v * 0.65);
      portrait(p, 0, 0.82);
      copy.forEach((draw, i) => draw(p, 0.05 + i * 0.08, 0.53 + i * 0.08));
    });
    const proof = track('.proof', [
      { translate: '85% 62%', rotate: '-11deg', scale: 0.92 },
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

    const print = track('.handset .blank-item', [
      { clipPath: 'inset(0 0 0% 0)' },
      { clipPath: 'inset(0 0 100% 0)' },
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

    // Only expose step navigation when each scene has a reachable scroll position.
    const titles = steps.map((step) => step.querySelector('h3'));
    const controls = titles.map((title, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = title.textContent;
      button.setAttribute('aria-label', 'Show step ' + (i + 1) + ', ' + title.textContent);
      button.addEventListener('click', () => {
        const start = wrap.getBoundingClientRect().top + window.scrollY - sticky;
        window.scrollTo({ top: start + travel * [0, 0.395, 0.99][i], behavior: 'smooth' });
      });
      return button;
    });
    function enableSteps(active) {
      titles.forEach((title, i) => {
        const btn = controls[i];
        if (active !== btn.isConnected) title.replaceChildren(active ? btn : btn.textContent);
      });
    }
    let pinned = false,
      sticky = 0,
      travel = 0;
    scene('.sequence', (top, h, v) => {
      const p = pinned
        ? top > sticky
          ? (-0.54 * (top - sticky)) / (v - sticky)
          : (sticky - top) / travel
        : -0.54 + (1.58 * (v - top)) / Math.min(v * 0.82, benchHeight + v * 0.22);
      proof(p, -0.56, 0.18);
      swatches.forEach((fn, i) => fn(p, -0.31 + i * 0.045, -0.2 + i * 0.045));
      phone(p, 0.01, 0.29);
      garment(p, 0.12, 0.31);
      print(p, 0.248, 0.36);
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
        const active = p > -0.4 && p < 1.12 && i === Math.min(2, Math.floor(progress));
        if (step.classList.contains('lit') === active) return;
        if (step.classList.toggle('lit', active)) controls[i].setAttribute('aria-current', 'step');
        else controls[i].removeAttribute('aria-current');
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
    // A parcel follows the delivery route as the label folds into place.
    const route = track('.route', [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }]);
    const envelope = track('.envelope', [
      { translate: '-70% 70%', rotate: '-24deg', scale: 0.7 },
      { translate: '4% -5%', rotate: '4deg', scale: 1.025, offset: 0.83 },
      { translate: '0 0', rotate: '0deg', scale: 1 },
    ]);
    const flap = track('.flap', [
      { transform: 'perspective(450px) rotateX(-150deg)' },
      { transform: 'perspective(450px) rotateX(0deg)' },
    ]);
    const door = track('.front-door', [{ scale: 0 }, { scale: 1.16, offset: 0.76 }, { scale: 1 }]);
    scene('.home-art', (top, h, v) => {
      const p = (v - top) / Math.min(h, v * 0.6);
      route(p, 0, 0.95);
      envelope(p, 0.02, 0.78);
      flap(p, 0.48, 0.84);
      door(p, 0.63, 0.96);
    });
    const scoreboard = track('.scoreboard', [
      { translate: '0 12%', rotate: '6deg' },
      { translate: '0 0', rotate: '0deg' },
    ]);
    scene('.score-wrap', (top, h, v) => scoreboard(v - top, 0, Math.min(h, v * 0.6)));
    const packs = all('.stock').map((node, i) =>
      track(node, [
        { translate: (i % 2 ? 40 : -40) + '% 55%', rotate: (i % 2 ? 26 : -26) + 'deg', scale: 0.72 },
        { translate: '0 -2%', rotate: '0deg', scale: 1.025, offset: 0.86 },
        { translate: '0 0', rotate: '0deg', scale: 1 },
      ]),
    );
    const tag = track('.manifest', [
      { translate: '-32% -90%', scale: 1.45, opacity: 0 },
      { translate: '0 0', scale: 0.92, opacity: 1, offset: 0.8 },
      { translate: '0 0', scale: 1, opacity: 1 },
    ]);
    scene('.crate', (top, h, v) => {
      const p = (v - top) / Math.min(h, v * 0.72);
      packs.forEach((fn, i) => fn(p, 0.08 * i, 0.54 + 0.08 * i));
      tag(p, 0.56, 0.94);
    });
    const sign = ['.yard .board', '.yard .stakes'].map((selector) =>
      track(selector, [
        { translate: '0 152%', rotate: '11deg' },
        { translate: '0 -6%', rotate: '-3deg', offset: 0.76 },
        { translate: '0 2%', rotate: '1deg', offset: 0.92 },
        { translate: '0 0', rotate: '0deg' },
      ]),
    );
    scene('.yard', (top, h, v) => sign.forEach((fn) => fn(v - top, 0, Math.min(v * 0.72, h * 0.94))));

    const tags = all('.end .hang').map((el, i) => {
      const direction = i ? -1 : 1;
      return track(el, [
        { transform: 'translateY(-94%) rotate(' + direction * 27 + 'deg)' },
        { transform: 'translateY(0%) rotate(' + direction * -8 + 'deg)', offset: 0.62 },
        { transform: 'translateY(0%) rotate(' + direction * 3 + 'deg)', offset: 0.82 },
        { transform: 'translateY(0%) rotate(0deg)' },
      ]);
    });
    const curtain = track('.end', [
      { clipPath: 'inset(0% 10% 0% 10% round 70px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 0px)' },
    ]);
    scene('.end', (top, h, v) => {
      const p = (v - top) / Math.min(v * 0.76, h * 1.12);
      curtain(p, 0, 0.55);
      tags.forEach((fn, i) => fn(p, 0.05 + i * 0.09, 0.68 + i * 0.17));
    });

    // Boundaries follow the transparent gutters of the official wordmark.
    const cuts = [0, 12.15, 22.45, 28.1, 39.15, 44.8, 55.8, 67.1, 76.9, 87.95, 100];
    const letters = document.createElement('span');
    letters.className = 'letters';
    letters.setAttribute('aria-hidden', 'true');
    const logo = cuts.slice(1).map((edge, i) => {
      const glyph = document.createElement('span');
      glyph.className = 'footer-letter';
      glyph.style.clipPath = 'inset(0 ' + (100 - edge) + '% 0 ' + cuts[i] + '%)';
      letters.append(glyph);
      return track(glyph, [
        { translate: '0 104%' },
        { translate: '0 -3%', offset: 0.83 },
        { translate: '0 0' },
      ]);
    });
    one('.footer-mark').append(letters);
    scene('.footer-mark', (top, h, v) => {
      const p = (v - top) / h;
      logo.forEach((fn, i) => fn(p, 0.045 * i, 0.72 + 0.045 * i));
    });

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
    reveal('.faq .answers', ':scope > details');
    reveal('#bulk-start', ':scope > label,:scope > button');
    reveal('main>.numbers', ':scope > *');
    reveal('.process>.center', ':scope > *');
    for (const selector of [
      '.season-copy',
      '.fund-copy',
      '.bulk-copy',
      '.sign-copy',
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

    // Reveal text line by line while keeping selection and screen reader order intact.
    const headlines = all('.season-copy h2,.process h2,.fund h2,.signs h2,.bulk h2');
    for (const title of headlines) {
      const accent = title.querySelector('em');
      if (!accent || !title.querySelector('br')) continue;
      const revealAccent = track(accent, [
        { translate: '0 .58em', opacity: 0.15, clipPath: 'inset(-20% 0 85% -10%)' },
        { translate: '0 0', opacity: 1, clipPath: 'inset(-20% -12% -30% -10%)' },
      ]);
      const titleSelector = headlines.indexOf(title);
      title.dataset.motionHeading = String(titleSelector);
      scene('[data-motion-heading="' + titleSelector + '"]', (top, h, v) =>
        revealAccent(v - top, h * 0.3, Math.min(h * 1.44, v * 0.42)),
      );
    }
    // Capture the previous material before the store swaps the active print.
    // The old print peels away to reveal the chosen artwork without hiding the item.
    const peel = (event) => {
      const target = event.target.closest('[data-look]');
      if (!target || !target.closest('.hero') || root.hasAttribute('data-custom')) return;
      const style = document.documentElement.dataset.design || 'letterpress';
      if (target.dataset.look === style) return;
      all('.shelf .tile').forEach((tile, i) => {
        if (!tile.offsetWidth) return;
        tile.querySelector('.old-print')?.remove();
        const overlay = document.createElement('span');
        overlay.className = 'old-print';
        overlay.setAttribute('aria-hidden', 'true');
        const swatch = tile.querySelector('.piece').cloneNode(false);
        swatch.classList.replace('piece', 'prior-item');
        swatch.style.backgroundImage = getComputedStyle(tile.querySelector('.piece')).backgroundImage;
        overlay.append(swatch);
        tile.append(overlay);
        const animation = overlay.animate(
          [{ clipPath: 'inset(0% 0 0 0)' }, { clipPath: 'inset(100% 0 0 0)' }],
          {
            delay: 55 * i,
            duration: 500,
            fill: 'both',
            easing: 'cubic-bezier(.5,0,.15,1)',
          },
        );
        reveals.add(animation);
        animation.onfinish = animation.oncancel = () => {
          overlay.remove();
          reveals.delete(animation);
        };
      });
    };
    one('.hero').addEventListener('click', peel, true);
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

      const fits = stage.offsetHeight + sticky + 16 <= viewport;
      if (fits && !pinned) enableSteps(true);
      pinned = fits && stage.offsetHeight + sticky + 16 <= viewport;
      if (!pinned) enableSteps(false);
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
      one('.hero').removeEventListener('click', peel, true);
      letters.remove();
      sizes.disconnect();
      show.disconnect();
      for (const animation of [...animations, ...reveals]) animation.cancel();
      steps.forEach((el) => {
        el.style.removeProperty('--done');
        el.classList.remove('lit');
      });
      root.classList.remove('choreography');
      for (const title of headlines) delete title.dataset.motionHeading;
      enableSteps(false);
      wrap.removeAttribute('data-pin');
    };
  }
  reducedMotion.addEventListener('change', start);
  start();
})();
