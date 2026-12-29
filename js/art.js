// 1-bit artwork: each drawing is a darkness value per cell (0..1) on a 200x80
// grid, thresholded through a 4x4 Bayer matrix and emitted as one SVG path.
(function () {
  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function draw(f) {
    let d = '';
    for (let y = 0; y < 80; y++) {
      let run = 0;
      for (let x = 0; x <= 200; x++) {
        const on = x < 200 && f(x + 0.5, y + 0.5) > (B[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
        if (on) run++;
        else if (run) { d += 'M' + (x - run) + ' ' + y + 'h' + run + 'v1h-' + run + 'z'; run = 0; }
      }
    }
    return d;
  }

  // Distance from (x, y) to the segment (a, b)-(c, d)
  function seg(x, y, a, b, c, d) {
    const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)));
    return Math.hypot(x - a - t * (c - a), y - b - t * (d - b));
  }

  const shapes = {
    gut(x0, y0) {
      const x = x0;
      const y = y0 + 2.2 * Math.sin(x / 13), L = 44, R = 164;
      let m = 99;
      for (let k = 0; k < 5; k++) {
        const c = 8 + k * 16;
        const a = L, b = k === 4 ? 220 : R;
        m = Math.min(m, Math.hypot(Math.max(a - x, 0, x - b), y - c));
        if (k < 4) {
          const right = k % 2 === 0, cx = right ? R : L;
          if (right ? x > cx : x < cx) m = Math.min(m, Math.abs(Math.hypot(x - cx, y - c - 8) - 8));
        }
      }
      m = Math.min(m, Math.hypot(x0 - L, Math.max(0, y - 8)));
      if (m > 6.6) return 0;
      if (m > 5.2) return 1;
      return 0.08 + 0.75 * Math.pow(m / 5.2, 2);
    },

    shirt(x, y) {
      const P = [[84, 22], [92, 26], [108, 26], [116, 22], [142, 36], [133, 52], [123, 47], [123, 84], [77, 84], [77, 47], [67, 52], [58, 36]];
      let inside = false, e = 99;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const [a, b] = P[i], [c, d] = P[j];
        if ((b > y) !== (d > y) && x < ((c - a) * (y - b)) / (d - b) + a) inside = !inside;
        e = Math.min(e, seg(x, y, a, b, c, d));
      }
      const hook = Math.min(seg(x, y, 100, 19, 100, 13), Math.abs(Math.hypot(x - 104, y - 11) - 4) + (y > 11 && x > 104 ? 9 : 0), seg(x, y, 100, 19, 84, 25), seg(x, y, 100, 19, 116, 25));
      if (e < 1 || hook < 1) return 1;
      if (hook < 2.6) return 0;
      if (inside) return e < 5 ? 0.3 : x > 112 ? 0.18 : 0;
      const r = Math.hypot(x - 100, (y - 46) * 1.1);
      const a = Math.atan2(y - 46, x - 100);
      return Math.max(0, 1.15 - r / 82 + (Math.sin(a * 18) > 0 ? 0.12 : -0.2));
    },

    moon(x, y) {
      const d = Math.hypot(x - 118, y - 34);
      if (y > 58 + 2 * Math.sin(x / 9)) {
        const glow = Math.max(0, 1 - Math.abs(x - 118) / (14 + (y - 58)));
        return 0.95 - 0.8 * glow * (Math.sin(y * 1.6) > -0.2 ? 1 : 0) - 0.3 * (Math.sin(x / 7 + y) > 0.6 ? 1 : 0);
      }
      if (d < 27) {
        const s = Math.hypot(x - 133, y - 27) / 30;
        const crater = Math.hypot(x - 104, y - 40) < 4 || Math.hypot(x - 111, y - 50) < 3 || Math.hypot(x - 101, y - 28) < 2.5;
        if (s >= 1) return crater ? 0.35 : 0.97;
      }
      const st = [[22, 14], [48, 32], [64, 10], [84, 24], [160, 12], [178, 34], [186, 10], [36, 48], [70, 46], [160, 48], [10, 34]];
      for (const [a, b] of st) if (Math.abs(x - a) + Math.abs(y - b) < 1.2 || (Math.abs(x - a) < 0.8 && Math.abs(y - b) < 4) || (Math.abs(y - b) < 0.8 && Math.abs(x - a) < 4)) return 1;
      return Math.max(0, (y - 20) / 95);
    },

    disc(x, y) {
      const dx = x - 138, dy = y - 40, d = Math.hypot(dx, dy);
      if (d < 1.6) return 1;
      if (d < 13) return d > 11.8 ? 1 : 0.1;
      if (d < 37) {
        const a = Math.atan2(dy, dx);
        const sheen = Math.pow(Math.abs(Math.cos(a - 0.7)), 14);
        return d > 35.6 ? 1 : 0.98 - 0.75 * sheen - (Math.sin(d * 1.9) > 0.75 ? 0.35 : 0);
      }
      if (x < 92 && x % 8 < 6) {
        const k = Math.floor(x / 8);
        const h = 12 + 26 * Math.abs(Math.sin(k * 1.35 + 0.6)) + 12 * Math.abs(Math.sin(k * 2.7));
        const t = 40 - Math.abs(y - 40);
        if (Math.abs(y - 40) < h * 0.7) return 0.35 + 0.65 * (t / 40);
      }
      return 0;
    },

    tree(x, y) {
      const N = [[100, 12, 8], [56, 32, 6.5], [148, 30, 6.5], [30, 52, 5], [80, 53, 5], [126, 52, 5], [172, 50, 5], [16, 71, 4], [44, 71, 4], [92, 72, 4], [116, 72, 4], [186, 70, 4], [160, 71, 4]];
      const E = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [3, 7], [3, 8], [4, 9], [5, 10], [6, 11], [6, 12]];
      for (const [a, b, r] of N) {
        const d = Math.hypot(x - a, y - b);
        if (d < r) return d > r - 1.5 ? 1 : 0.1 + 0.8 * Math.max(0, (x - a + y - b) / (r * 1.6));
        if (d < r + 1.6) return 0;
      }
      for (const [i, j] of E) {
        const m = seg(x, y, N[i][0], N[i][1], N[j][0], N[j][1]);
        if (m < 1) return 1;
        if (m < 2.4) return 0;
      }
      return Math.max(0, 0.62 - Math.hypot((x - 100) / 2.1, y - 6) / 92);
    }
  };

  const cache = {};
  window.pixelArt = function (name) {
    return cache[name] || (cache[name] = draw(shapes[name]));
  };

  // Any <path data-art="name"> already in the page gets its drawing.
  document.querySelectorAll('path[data-art]').forEach((p) => p.setAttribute('d', window.pixelArt(p.dataset.art)));
})();
