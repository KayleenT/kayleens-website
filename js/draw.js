// About page: a 24 x 11 grid you can draw on, with five sheet colours.
(function () {
  const COLS = 24, ROWS = 11;
  // [sheet, ink, label, text on the sheet, text on the Clear button]
  const SHEETS = [
    ['#891A44', '#FFB3CB', 'Fuchsia and blush', '#FFE6EE', '#2A0614'],
    ['#D5D08A', '#891A44', 'Light green and fuchsia', '#2A0614', '#FFE6EE'],
    ['#671431', '#B9B4FF', 'Burgundy and lilac', '#FFE6EE', '#2A0614'],
    ['#E0AEC4', '#D97654', 'Pink and orange', '#2A0614', '#2A0614'],
    ['#671431', '#CDD35C', 'Burgundy and lime', '#FFE6EE', '#2A0614']
  ];
  // The greeting the grid starts with
  const START = [51, 61, 63, 75, 85, 87, 99, 100, 101, 105, 106, 109, 111, 114, 115, 123, 126, 128, 131, 133, 135, 137, 140, 147, 150, 152, 153, 154, 155, 157, 159, 161, 164, 171, 174, 176, 181, 183, 185, 188, 195, 198, 201, 202, 203, 205, 207, 210, 211];

  const root = document.getElementById('draw');
  const grid = root.querySelector('.grid');
  const tools = root.querySelector('.draw__tools');
  const clear = root.querySelector('.clear');

  const cells = [];
  for (let k = 0; k < COLS * ROWS; k++) cells.push(grid.appendChild(document.createElement('i')));
  START.forEach((k) => cells[k].classList.add('on'));

  const swatches = SHEETS.map(([bg, ink, label], i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'swatch';
    b.setAttribute('aria-label', label);
    b.style.background = bg;
    b.appendChild(document.createElement('span')).style.background = ink;
    b.addEventListener('click', () => use(i));
    tools.insertBefore(b, clear);
    return b;
  });

  function use(s) {
    const [bg, ink, , tx, acTx] = SHEETS[s];
    const light = tx === '#2A0614'; // light sheets get dark outlines
    const set = (k, v) => root.style.setProperty(k, v);
    set('--bg', bg);
    set('--tx', tx);
    set('--ac', ink);
    set('--ac-tx', acTx);
    set('--line', tx + '55');
    set('--edge', light ? '#2A0614' : '#FFFFFF');
    set('--edge-off', light ? '#2A061466' : '#FFFFFF66');
    swatches.forEach((b, i) => b.setAttribute('aria-pressed', String(i === s)));
  }
  use(4);

  clear.addEventListener('click', () => cells.forEach((c) => c.classList.remove('on')));

  // The first square you touch decides whether this stroke draws or erases.
  let pen = null, last = null;
  const cellAt = (x, y) => {
    const r = grid.getBoundingClientRect();
    const col = Math.floor(((x - r.left) / r.width) * COLS);
    const row = Math.floor(((y - r.top) / r.height) * ROWS);
    return col >= 0 && col < COLS && row >= 0 && row < ROWS ? cells[row * COLS + col] : null;
  };
  grid.addEventListener('pointerdown', (e) => {
    const c = cellAt(e.clientX, e.clientY);
    if (!c) return;
    e.preventDefault();
    pen = !c.classList.contains('on');
    c.classList.toggle('on', pen);
    last = [e.clientX, e.clientY];
    grid.setPointerCapture(e.pointerId);
  });
  grid.addEventListener('pointermove', (e) => {
    if (pen === null) return;
    // Fill in the squares between pointer samples so a fast stroke has no gaps
    const [x0, y0] = last, x1 = e.clientX, y1 = e.clientY;
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6));
    for (let s = 1; s <= steps; s++) {
      const c = cellAt(x0 + ((x1 - x0) * s) / steps, y0 + ((y1 - y0) * s) / steps);
      if (c) c.classList.toggle('on', pen);
    }
    last = [x1, y1];
  });
  const stop = () => { pen = null; };
  grid.addEventListener('pointerup', stop);
  grid.addEventListener('pointercancel', stop);
})();
