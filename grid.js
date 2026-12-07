/* Gliding highlight, a plain-JavaScript version of "Highlight Grid" from Vengeance UI
 * (https://github.com/Ashutoshx7/VengeanceUI), MIT License, Copyright (c) 2025-2026 Ashutoshx7.
 * Permission notice: see liquid.js. */
(() => {
  const grid = document.querySelector('.hgrid');
  if (!grid) return;
  const highlight = grid.querySelector('.highlight'), cells = [...grid.querySelectorAll('.cell')];
  let active = cells[0];

  function moveTo(cell) {
    active = cell;
    const a = cell.getBoundingClientRect(), b = grid.getBoundingClientRect();
    if (!a.width) return;
    Object.assign(highlight.style, {
      opacity: 1, width: `${a.width}px`, height: `${a.height}px`,
      transform: `translate(${a.left - b.left - grid.clientLeft}px, ${a.top - b.top - grid.clientTop}px)`,
    });
    // The clouds under the pointer fade in as the highlight glides there.
    highlight.querySelectorAll('i').forEach(i => i.classList.toggle('on', i.dataset.sky === cell.dataset.sky));
    cells.forEach(c => c.classList.toggle('on', c === cell));
  }
  cells.forEach(cell => ['pointerenter', 'focus', 'click'].forEach(type => cell.addEventListener(type, () => moveTo(cell))));
  // Start parked on the first cell, and stay aligned when the layout changes.
  grid.classList.add('ready');
  moveTo(active);
  new ResizeObserver(() => moveTo(active)).observe(grid);
})();
