// Pixel-art frames and glyphs drawn on an integer cell grid (cell = sprite pixel size).
// .pf elements: measured after fonts load, snapped up to the grid, then given an SVG frame
// with stepped corners, an optional 1-cell outline and an optional tail.
(function () {
  const NS = 'http://www.w3.org/2000/svg';

  function frameMask(W, H, tail) {
    const side = tail && tail.side === 'l';
    const ox = side ? 3 : 0;                               // left tail needs 3 extra columns
    const rows = H + (tail && !side ? 3 : 0);
    const m = Array.from({ length: rows }, () => new Array(W + ox).fill(0));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const inset = y === 0 || y === H - 1 ? 2 : (y === 1 || y === H - 2 ? 1 : 0);
      if (x >= inset && x < W - inset) m[y][x + ox] = 1;
    }
    if (side) {
      // tail on the left edge, pointing left and slightly down from row tail.at
      const t = tail.at;
      [[2, t, t + 3], [1, t + 1, t + 3], [0, t + 2, t + 3]].forEach(([x, a, b]) => { for (let y = a; y <= b; y++) if (y < H) m[y][x] = 1; });
    } else if (tail) {
      // tail = {at: column of tail root, dir: -1 left, 0 down, 1 right}
      const t = tail.at, d = tail.dir;
      const spans = d === 0 ? [[t, t + 3], [t + 1, t + 2], [t + 1, t + 2]]
        : d < 0 ? [[t, t + 3], [t - 1, t + 1], [t - 2, t - 1]]
          : [[t, t + 3], [t + 2, t + 4], [t + 4, t + 5]];
      // three rows below the body; the body's bottom row above span 0 stops being an edge,
      // so the outline opens and the tail reads as part of the bubble
      spans.forEach(([a, b], i) => { for (let x = a; x <= b; x++) if (x >= 0 && x < W) m[H + i][x] = 1; });
    }
    return m;
  }

  function svgFromMask(m, cell, fill, outline) {
    const rows = m.length, W = m[0].length;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'frame');
    svg.setAttribute('width', W * cell); svg.setAttribute('height', rows * cell);
    svg.setAttribute('viewBox', `0 0 ${W} ${rows}`);
    const inside = (x, y) => y >= 0 && y < rows && x >= 0 && x < W && m[y][x];
    let dF = '', dO = '';
    for (let y = 0; y < rows; y++) for (let x = 0; x < W; x++) {
      if (!m[y][x]) continue;
      const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
      const r = `M${x} ${y}h1v1h-1z`;
      if (outline && edge) dO += r; else dF += r;
    }
    const p1 = document.createElementNS(NS, 'path'); p1.setAttribute('d', dF); p1.setAttribute('fill', fill); svg.appendChild(p1);
    if (outline) { const p2 = document.createElementNS(NS, 'path'); p2.setAttribute('d', dO); p2.setAttribute('fill', outline); svg.appendChild(p2); }
    return svg;
  }

  function frame(el) {
    const cell = +el.dataset.cell || 8;
    const fill = el.dataset.fill, outline = el.dataset.outline || null;
    const r = el.getBoundingClientRect();
    // measure untransformed size
    const w = el.offsetWidth, h = el.offsetHeight;
    const W = Math.ceil(w / cell), H = Math.ceil(h / cell);
    el.style.width = W * cell + 'px'; el.style.height = H * cell + 'px';
    let tail = null;
    if (el.dataset.tail) {
      // "pos,dir" = bottom tail (pos 0..1 along bottom edge); "pos,0,l" = left tail (pos along left edge)
      const [pos, dir, side] = el.dataset.tail.split(',');
      tail = side === 'l'
        ? { side: 'l', at: Math.max(2, Math.min(H - 6, Math.round(+pos * H))) }
        : { at: Math.max(3, Math.min(W - 6, Math.round(+pos * W))), dir: +dir };
    }
    const svg = svgFromMask(frameMask(W, H, tail), cell, fill, outline);
    if (tail && tail.side === 'l') svg.style.left = -3 * cell + 'px';
    el.prepend(svg);
  }

  // data-map="rows|separated|by|bars" data-cell="8" data-colors='{"#":"#0B0D26"}'
  function glyph(el) {
    const cell = +el.dataset.cell || 8;
    const rows = el.dataset.map.split('|');
    const colors = JSON.parse(el.dataset.colors || '{"#":"currentColor"}');
    const W = Math.max(...rows.map(r => r.length)), H = rows.length;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', W * cell); svg.setAttribute('height', H * cell);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('shape-rendering', 'crispEdges');
    const paths = {};
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (colors[ch]) paths[ch] = (paths[ch] || '') + `M${x} ${y}h1v1h-1z`; }));
    for (const [ch, d] of Object.entries(paths)) {
      const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('fill', colors[ch]); svg.appendChild(p);
    }
    el.appendChild(svg);
  }

  window.__layout = async function () {
    await document.fonts.ready;
    document.querySelectorAll('[data-map]').forEach(glyph);
    document.querySelectorAll('.pf').forEach(frame);
    // Banner 2: keep the phone mock-up (and its toast/badge) below the subheadline, whatever its length.
    const sub = document.querySelector('.sub'), toast = document.querySelector('.toast');
    if (sub && toast) {
      const shift = sub.getBoundingClientRect().bottom + 28 - toast.getBoundingClientRect().top;
      if (shift > 0) document.querySelectorAll('.phone, .toast, .badge').forEach(el => { el.style.top = (parseFloat(el.style.top) + shift) + 'px'; });
    }
    window.__ready = true;
  };
  window.__layout();
})();
