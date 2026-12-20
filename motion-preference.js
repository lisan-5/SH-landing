// Local review can opt into the full experience without changing system settings.
const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
const localPreview = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
function readMotionChoice() {
  if (!localPreview) return false;
  const choice = new URLSearchParams(location.search).get('motion');
  try {
    if (choice === 'off') sessionStorage.removeItem('spirit-motion');
    if (choice === 'on') sessionStorage.setItem('spirit-motion', 'on');
    return sessionStorage.getItem('spirit-motion') === 'on';
  } catch {
    return choice === 'on';
  }
}
const previewMotion = readMotionChoice();
const reducedMotion = previewMotion ? matchMedia('not all') : systemMotion;

if (previewMotion) {
  for (const sheet of document.styleSheets) {
    if (sheet.href && new URL(sheet.href).origin !== location.origin) continue;
    for (const rule of sheet.cssRules) {
      if (!(rule instanceof CSSMediaRule)) continue;
      if (rule.conditionText === '(prefers-reduced-motion: no-preference)') rule.media.mediaText = 'all';
      if (rule.conditionText === '(prefers-reduced-motion: reduce)') rule.media.mediaText = 'not all';
    }
  }
}

function syncMotion() {
  document.documentElement.classList.toggle('in-motion', !reducedMotion.matches);
}
syncMotion();
reducedMotion.addEventListener('change', syncMotion);
