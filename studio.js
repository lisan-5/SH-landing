// The studio keeps uploaded artwork and organization details in memory only.
const journey = one('#journey'),
  screenArea = one('#screen');
const arrow = '<svg><use href="#arrow"/></svg>';
const project = {
  name: '',
  color: '#6328a0',
  logo: null,
  style: 'letterpress',
  garments: [],
  group: 'Team',
  amount: 75,
  kind: 'apparel',
  method: 'individual',
  date: '',
  raise: false,
};
const pages = {};
function panel(title, label, body) {
  screenArea.innerHTML = `<p class="kicker">${label}</p><h2 id="view-title" tabindex="-1">${title}</h2>${body}`;
}
function navigate(view) {
  if (detail.open) detail.close();
  if (header.classList.contains('open')) menu.focus();
  setMenu(false);
  journey.dataset.page = view;
  pages[view]();
  if (!journey.open) journey.showModal();
  journey.scrollTop = 0;
  one('#view-title').focus({ preventScroll: true });
}
document.addEventListener('click', (e) => {
  const trigger = e.target.closest('[data-view]');
  if (trigger) {
    if (trigger.tagName === 'A' && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return;
    e.preventDefault();
    if (trigger.dataset.view === 'plan') {
      if (trigger.closest('#detail')) {
        const item = products[productIndex].dataset.item;
        project.kind = { cap: 'hat', tote: 'tote' }[item] || 'apparel';
        project.method = 'individual';
      } else if (!trigger.closest('#journey')) {
        project.method = 'individual';
      }
    }
    navigate(trigger.dataset.view);
  }
  if (e.target.closest('[data-save]')) saveBoard(e.target.closest('[data-save]'));
});
journey.addEventListener('close', () => {
  if (!journey.open) screenArea.replaceChildren();
});
function imgFrom(url) {
  const image = new Image();
  image.src = url;
  return image.decode().then(() => image);
}
function canvas(w, h) {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  return el.getContext('2d');
}
function fit(ctx, image, x, y, w, h) {
  const scale = Math.min(w / image.width, h / image.height);
  const width = image.width * scale,
    height = image.height * scale;
  ctx.drawImage(image, x + (w - width) / 2, y + (h - height) / 2, width, height);
}
function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
const blanks = imgFrom(merchSheets.plain);
const placements = [
  [0, 0, 0.34, 0.333, 0.32, 0.24],
  [1, 0, 0.348, 0.275, 0.295, 0.228],
  [1, 1, 0.3, 0.215, 0.4, 0.331],
  [0, 1, 0.292, 0.488, 0.416, 0.344],
];
function drawItem(ctx, sheet, i, logo) {
  const [col, row, x, y, w, h] = placements[i],
    side = ctx.canvas.width;
  ctx.drawImage(
    sheet,
    (col * sheet.width) / 2,
    (row * sheet.height) / 2,
    sheet.width / 2,
    sheet.height / 2,
    0,
    0,
    side,
    side,
  );
  if (logo) {
    ctx.globalAlpha = 0.95;
    fit(ctx, logo, x * side, y * side, w * side, h * side);
    ctx.globalAlpha = 1;
  }
}
// Render lettering once per group and reuse the art in the downloadable board.
function groupPrint(index, name = project.name) {
  const c = canvas(700, 440);
  const dark = index === 2;
  const ink = dark ? '#fff6d8' : '#381958';
  const edge = dark ? '#ffc450' : '#fff8ed';
  const words = name.trim().toUpperCase().split(/\s+/);
  let cut = 1;
  for (let i = 2; i < words.length; i++) {
    const width = (k) => Math.max(words.slice(0, k).join(' ').length, words.slice(k).join(' ').length);
    if (width(i) < width(cut)) cut = i;
  }
  const lines = name ? [words.slice(0, cut).join(' '), words.slice(cut).join(' ')] : ['SPIRIT', 'HERO'];
  c.textAlign = 'center';
  c.translate(350, 0);
  c.lineJoin = 'round';
  c.font = '900 189px Georgia,serif';
  c.fillStyle = ink;
  c.strokeStyle = edge;
  lines.filter(Boolean).forEach((line, i) => {
    const y = lines[1] ? 180 + i * 155 : 249;
    c.lineWidth = 18;
    c.strokeText(line, 0, y, 650);
    c.fillText(line, 0, y, 650);
    c.lineWidth = 3;
    c.strokeStyle = ink;
    c.strokeText(line, 0, y, 650);
    c.strokeStyle = edge;
  });
  c.font = '700 57px Arial';
  c.fillText('★   ★   ★', 0, 420);
  c.fillRect(-260, 392, 126, 10);
  c.fillRect(134, 392, 126, 10);
  return c.canvas;
}
let printedName,
  printJob = 0;
async function refreshPrint(name = project.name) {
  if (printedName === name) return;
  printedName = name;
  const id = ++printJob;
  const sheet = await blanks;
  if (id !== printJob) return;
  const board = canvas(1280, 1280);
  placements.forEach(([col, row], i) => {
    const area = canvas(640, 640);
    drawItem(area, sheet, i, groupPrint(i, name));
    board.drawImage(area.canvas, col * 640, row * 640);
  });
  board.canvas.toBlob(
    (blob) => {
      if (id !== printJob || !blob) return;
      const old = refreshPrint.url;
      refreshPrint.url = URL.createObjectURL(blob);
      root.style.setProperty('--imprint', 'url(' + refreshPrint.url + ')');
      if (old) URL.revokeObjectURL(old);
    },
    'image/webp',
    0.91,
  );
}
function showCustomer() {
  refreshPrint();
  const custom = !!project.logo && project.style === 'custom';
  root.toggleAttribute('data-custom', custom);
  root.style.setProperty('--brand', project.color);
  all('.store-name').forEach(
    (node) =>
      (node.textContent = project.name || (node.closest('#rename') ? 'Name your store' : 'Your store')),
  );
  one('.share-row').hidden = !(project.name || project.logo);
  one('.preview span').textContent = project.logo ? 'Edit logo' : 'Add your logo';
  one('#rename').setAttribute(
    'aria-label',
    project.name ? 'Rename ' + project.name : 'Name your sample store',
  );
  all('[data-look]').forEach((b) =>
    b.setAttribute('aria-pressed', !custom && b.dataset.look === project.style),
  );
  all('[data-restore]').forEach((b) => b.setAttribute('aria-pressed', custom));
  if (custom) {
    one('#caption').textContent = 'Your artwork · Sample placement';
    one('#detail .kicker').textContent = project.name || 'Your store';
  } else one('#detail .kicker').textContent = 'Sample design';
}
function useCustom() {
  project.style = 'custom';
  showCustomer();
  renderPreview();
}
function useSample(look) {
  root.dataset.design = look;
  project.style = look;
  describeProduct();
  showCustomer();
  renderPreview();
}
all('[data-item]').forEach((btn) => btn.addEventListener('click', showCustomer));
all('[data-look]').forEach((btn) => btn.addEventListener('click', () => useSample(btn.dataset.look)));
function renderPreview() {
  all('.studio-grid .piece').forEach((el, i) => (el.className = 'piece ' + products[i].dataset.item));
  all('.sample-title').forEach((node) => (node.textContent = project.name || 'Your store'));
  all('.studio-restore').forEach((el) => (el.hidden = !project.logo));
}
let loadToken = 0;
async function readLogo(file) {
  const error = one('#upload-info');
  const token = ++loadToken;
  error.textContent = 'Reading artwork…';
  try {
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024)
      throw Error('Choose a PNG, JPEG or WebP file up to 8 MB.');
    const bitmap = await createImageBitmap(file);
    if (bitmap.width * bitmap.height > 32000000) {
      bitmap.close();
      throw Error('Use a smaller image, up to 32 megapixels.');
    }
    const ratio = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
    const ctx = canvas(
      Math.max(1, Math.round(bitmap.width * ratio)),
      Math.max(1, Math.round(bitmap.height * ratio)),
    );
    ctx.drawImage(bitmap, 0, 0, ctx.canvas.width, ctx.canvas.height);
    bitmap.close();
    const photo = await blanks;
    if (token !== loadToken || !error.isConnected) return;
    project.logo = ctx.canvas;
    root.style.setProperty('--logo', 'url(' + project.logo.toDataURL() + ')');
    project.garments = products.map((product, i) => {
      const item = canvas(600, 600);
      drawItem(item, photo, i, project.logo);
      root.style.setProperty(
        '--' + product.dataset.item,
        'url(' + item.canvas.toDataURL('image/webp', 0.93) + ')',
      );
      return item.canvas;
    });
    all('.choices').forEach((row) => {
      if (row.querySelector('[data-restore]')) return;
      const button = document.createElement('button');
      button.dataset.restore = '';
      button.setAttribute('aria-label', 'Use my logo');
      button.onclick = useCustom;
      row.append(button);
    });
    useCustom();
    error.textContent = 'Preview ready. Your artwork stays in this tab.';
  } catch (err) {
    error.textContent =
      err.name === 'Error' ? err.message : 'We couldn’t read that image. Try another file.';
  }
}
function clearLogo() {
  ++loadToken;
  project.logo = null;
  project.garments = [];
  for (const key of ['logo', 'cap', 'tee', 'tote', 'hoodie']) root.style.removeProperty('--' + key);
  all('[data-restore]').forEach((b) => b.remove());
  useSample(root.dataset.design);
  navigate('studio');
}
const miniStore =
  () => `<div class="mini-shop"><div class="mini-top"><span class="patch current"></span><b class="sample-title"></b></div>
<div class="studio-grid">${products.map((p) => `<div class="tile"><span class="piece ${p.dataset.item}"></span></div>`).join('')}</div></div>`;
pages.studio = () => {
  panel(
    'Make it yours.',
    'Store preview',
    `<div class="studio-layout"><div class="studio-art">${miniStore()}</div>
  <div class="controls">
  <label for="org">Organization name</label><input id="org" maxlength="48" placeholder="Your group or team" autocomplete="organization">
  <label class="upload" for="art"><input type="file" id="art" accept="image/png,image/jpeg,image/webp"><svg><use href="#zoom"/></svg> ${project.logo ? 'Replace logo' : 'Choose a logo'}</label>
  <small id="upload-info" role="status">Transparent PNG works best. JPEG and WebP also welcome, up to 8 MB. Files stay on your device.</small>
  <div class="studio-restore"><button class="under" data-customize>Use my logo</button><button class="under" id="remove-art">Remove file</button></div>
  <label class="brand-field">Store accent <input id="tint" type="color"></label>
  <button class="text-link" data-view="gallery">Browse sample designs ${arrow}</button>
  <button class="btn" data-view="plan">Plan my order ${arrow}</button>
  <button class="under" data-view="create">Create a free store</button><button data-save class="under">Download preview</button>
  </div></div><p class="note">This is a visual sample. Our team confirms items, colors and print placement with you before production.</p>`,
  );
  const org = one('#org');
  org.value = project.name;
  org.oninput = () => {
    project.name = org.value.trim();
    showCustomer();
    renderPreview();
  };
  const tint = one('#tint');
  tint.value = project.color;
  tint.oninput = () => {
    project.color = tint.value;
    showCustomer();
  };
  const art = one('#art');
  art.onchange = () => {
    if (art.files[0]) readLogo(art.files[0]);
    art.value = '';
  };
  const drop = one('.upload');
  drop.ondragover = (e) => {
    e.preventDefault();
    drop.classList.add('over');
  };
  drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = (e) => {
    e.preventDefault();
    drop.classList.remove('over');
    if (e.dataTransfer.files[0]) readLogo(e.dataTransfer.files[0]);
  };
  one('#remove-art').onclick = clearLogo;
  one('[data-customize]').onclick = useCustom;
  renderPreview();
};
async function saveBoard(button) {
  const label = button.textContent;
  button.disabled = true;
  button.textContent = 'Preparing image…';
  let failed = false;
  try {
    const ctx = canvas(1600, 735),
      style = project.style;
    const sheet = await imgFrom(
      merchSheets[style === 'custom' ? 'plain' : style === 'letterpress' ? 'plain' : style],
    );
    const brand = await imgFrom(merchSheets.mark);
    ctx.fillStyle = '#faf9f7';
    ctx.fillRect(0, 0, 1600, 735);
    ctx.fillStyle = project.color;
    ctx.fillRect(0, 0, 1600, 18);
    ctx.fillStyle = '#18151b';
    ctx.font = '640 68px Merch,Arial';
    ctx.fillText(project.name || 'Your store', 56, 128, 1100);
    fit(ctx, brand, 1210, 68, 330, 78);
    products.forEach((product, i) => {
      const c = canvas(650, 650);
      drawItem(
        c,
        sheet,
        i,
        style === 'custom' ? project.logo : style === 'letterpress' ? groupPrint(i) : null,
      );
      const x = 54 + i * 380;
      ctx.drawImage(c.canvas, x, 190, 350, 350);
      ctx.font = '550 27px Inter,Arial';
      ctx.fillText(product.querySelector('.name').textContent.trim(), x, 588);
    });
    ctx.fillStyle = '#675e6b';
    ctx.font = '24px Inter,Arial';
    ctx.fillText('Store concept   /   Sample products and placement', 54, 685);
    ctx.fillText('spirithero.com', 1370, 685);
    const blob = await new Promise((resolve) => ctx.canvas.toBlob(resolve));
    if (!blob) throw Error('Unable to generate preview');
    download(blob, 'Spirit-Hero-preview.png');
  } catch {
    failed = true;
  } finally {
    button.textContent = failed ? 'Download failed. Try again' : label;
    button.disabled = false;
  }
}
pages.gallery = () => {
  panel(
    'Pick a starting point.',
    'Design gallery',
    `<div class="gallery">${Object.entries(collection)
      .map(
        ([key, items]) =>
          `<button data-sample="${key}"><span class="patch ${key}"></span><b>${items[0]}</b></button>`,
      )
      .join('')}</div>
  <div class="line-actions"><button class="btn" data-view="studio">Use your own logo ${arrow}</button>
  <a class="text-link" target="_blank" rel="noopener" href="https://spirithero.com/collections/design-ideas">Full design library ↗</a></div>`,
  );
  all('[data-sample]').forEach(
    (b) =>
      (b.onclick = () => {
        useSample(b.dataset.sample);
        navigate('studio');
      }),
  );
};
showCustomer();

// Edit the preview inline. Only a confirmed name is shared with the order planner.
const rename = one('#rename');
const naming = one('#naming');
const shopName = one('#print-name');
function editStoreName(open, restoreFocus = true) {
  rename.setAttribute('aria-expanded', String(open));
  rename.closest('h2').hidden = open;
  naming.hidden = !open;
  if (!open) refreshPrint();
  if (open) {
    shopName.value = project.name;
    shopName.focus();
    shopName.select();
  } else if (restoreFocus) {
    rename.focus({ preventScroll: true });
  }
}
shopName.addEventListener('input', () => {
  if (project.style === 'letterpress') refreshPrint(shopName.value.trim());
});
rename.onclick = () => editStoreName(true);
naming.onsubmit = (e) => {
  e.preventDefault();
  project.name = shopName.value.trim();
  if (!project.logo) useSample('letterpress');
  showCustomer();
  renderPreview();
  editStoreName(false);
  if (!reducedMotion.matches && project.style === 'letterpress') {
    products.forEach((el, i) =>
      el.querySelector('.piece').animate(
        [
          { filter: 'brightness(1)', scale: 1 },
          { filter: 'brightness(1.06)', scale: 1.065, offset: 0.4 },
          { filter: 'brightness(1)', scale: 1 },
        ],
        { duration: 480, delay: i * 70, easing: 'ease-out' },
      ),
    );
  }
  one('#update').textContent = project.name
    ? 'Store preview named ' + project.name
    : 'Store name cleared';
};
naming.querySelector('[type=button]').onclick = () => editStoreName(false);
naming.onkeydown = (e) => {
  if (e.key === 'Escape') editStoreName(false);
};
document.addEventListener('click', (e) => {
  if (!naming.hidden && !naming.contains(e.target) && !rename.contains(e.target))
    editStoreName(false, false);
});
