// The site plays by default. Remember the visitor's own choice across pages.
function readMotionChoice() {
  const url = new URL(location.href);
  const choice = url.searchParams.get('motion');
  try {
    if (choice === 'off' || choice === 'on') {
      localStorage.setItem('spirit-motion', choice);
      url.searchParams.delete('motion');
      history.replaceState(history.state, '', url);
    }
    return localStorage.getItem('spirit-motion') !== 'off';
  } catch {
    return choice !== 'off';
  }
}
const motionEnabled = readMotionChoice();
const reducedMotion = matchMedia(motionEnabled ? 'not all' : 'all');
document.documentElement.classList.toggle('in-motion', motionEnabled);

for (const sheet of document.styleSheets) {
  if (sheet.href && new URL(sheet.href).origin !== location.origin) continue;
  let rules;
  try {
    rules = sheet.cssRules;
  } catch {
    continue;
  }
  for (const rule of rules) {
    if (!(rule instanceof CSSMediaRule)) continue;
    if (rule.conditionText === '(prefers-reduced-motion: no-preference)')
      rule.media.mediaText = motionEnabled ? 'all' : 'not all';
    if (rule.conditionText === '(prefers-reduced-motion: reduce)')
      rule.media.mediaText = motionEnabled ? 'not all' : 'all';
  }
}

const motionControl = document.createElement('a');
const motionUrl = new URL(location.href);
motionUrl.searchParams.set('motion', motionEnabled ? 'off' : 'on');
motionControl.href = motionUrl.href;
motionControl.className = 'motion-switch';
motionControl.textContent = motionEnabled ? 'Pause animations' : 'Play animations';
document.body.append(motionControl);
