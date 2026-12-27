// The hero controls and the material lab share one finish and one set of physics.
(() => {
  const engine = window.VenomEngine;
  const machine = document.querySelector('.machine');
  const heading = document.querySelector('.intro h1');
  const controls = [...document.querySelectorAll('[data-finish]')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!engine || !machine) return;
  const presets = engine.getState().presets;
  let clearEffect;
  function offset() {
    if (motion.matches || document.querySelector('.pause.paused')) return;
    heading.classList.add('splice');
    clearTimeout(clearEffect);
    clearEffect = setTimeout(() => heading.classList.remove('splice'), 280);
  }
  for (const word of heading.querySelectorAll('.word')) word.dataset.word = word.textContent;
  heading.addEventListener('pointerenter', offset);
  for (const control of controls) {
    control.addEventListener('click', () => {
      const preset = presets[Number(control.dataset.finish)];
      if (preset !== engine.getState().preset) engine.setPreset(preset);
    });
  }
  // The wheels take up the horizontal drag and unwind on release.
  const dial = machine.querySelector('.orbital');
  const canvas = machine.querySelector('canvas');
  let anchor;
  canvas.addEventListener('pointerdown', e => {
    if (motion.matches || e.button || engine.getState().paused || !canvas.classList.contains('live')) return;
    anchor = e.clientX;
    dial.classList.add('winding');
  });
  canvas.addEventListener('pointermove', e => {
    if (anchor == null) return;
    dial.style.setProperty('--wind', (e.clientX - anchor) * 60 / canvas.clientWidth + 'deg');
  });
  const unwind = () => {
    anchor = null;
    dial.classList.remove('winding');
    dial.style.removeProperty('--wind');
  };
  for (const event of ['lostpointercapture','pointerup','pointercancel','pointerleave']) {
    canvas.addEventListener(event, unwind);
  }
  const demonstration = document.querySelector('.show-split');
  if (demonstration && engine.demonstrate) {
    demonstration.hidden = false;
    demonstration.addEventListener('click', () => engine.demonstrate());
  }
  function reflect(state) {
    const i = presets.indexOf(state.preset);
    machine.dataset.tone = String(i);
    const desktop = document.querySelector('#os-mount');
    if (desktop) desktop.dataset.tone = String(i);
    machine.style.setProperty('--index', (i * 30) + 'deg');
    controls.forEach((control, n) => control.setAttribute('aria-pressed', String(i === n)));
    document.querySelectorAll('.rw-preset-btn').forEach(b => {
      b.classList.toggle('is-active', b.dataset.preset === state.preset);
    });
    document.querySelectorAll('#os-mount [data-physics]').forEach(slider => {
      const key = slider.dataset.physics;
      const value = Math.round(state.physics[key] * 100);
      slider.value = String(value);
      const label = slider.closest('label')?.querySelector('[data-val-for]');
      if (label) label.textContent = value + '%';
    });
    if (state.reason === 'preset') offset();
  }
  engine.subscribe(state => {
    if (state.reason === 'preset' || state.reason === 'physics') reflect(state);
  });
  reflect(engine.getState());
})();
