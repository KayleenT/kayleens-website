// Work page: hovering, focusing or tapping a project row flips the sheet
// below it to that project. All project content lives on the rows in work.html.
(function () {
  const rows = Array.from(document.querySelectorAll('.row'));
  const sheet = document.getElementById('sheet');
  const about = sheet.querySelector('[data-slot="about"]');
  const made = sheet.querySelector('[data-slot="made"]');
  const cta = sheet.querySelector('.cta');
  const svg = sheet.querySelector('svg');
  const path = svg.querySelector('path');
  let current = -1, flips = 0;

  function pick(i, animate) {
    if (i === current) return;
    current = i;
    const d = rows[i].dataset;
    const deep = 'deep' in d; // light sheet: dark ink, light button text

    rows.forEach((r, k) => r.classList.toggle('is-on', k === i));
    rows[i].style.setProperty('--row', deep ? d.bg : d.ink);

    sheet.style.setProperty('--bg', d.bg);
    sheet.style.setProperty('--tx', deep ? '#2A0614' : '#FFE6EE');
    sheet.style.setProperty('--ink-c', d.ink);
    sheet.style.setProperty('--btn', deep ? '#FFE6EE' : '#2A0614');
    about.textContent = d.about;
    made.textContent = d.made;
    cta.textContent = d.cta;
    cta.href = d.go;
    svg.setAttribute('aria-label', d.alt);
    path.setAttribute('d', window.pixelArt(d.art));
    path.setAttribute('fill', d.ink);

    if (animate) {
      // Alternate between two identical keyframes so the flip restarts each time
      sheet.style.animation = (++flips % 2 ? 'flipA' : 'flipB') + ' 320ms cubic-bezier(.2,.8,.3,1)';
    }
  }

  rows.forEach((r, i) => {
    r.style.setProperty('--dot-bg', r.dataset.bg);
    r.style.setProperty('--dot-ink', r.dataset.ink);
    ['mouseenter', 'focus', 'click'].forEach((ev) => r.addEventListener(ev, () => pick(i, true)));
  });

  // work.html#hotspot opens with that project showing
  const fromHash = rows.findIndex((r) => '#' + r.dataset.slug === location.hash);
  pick(fromHash < 0 ? 0 : fromHash, false);
  if (fromHash >= 0) sheet.scrollIntoView();
})();
