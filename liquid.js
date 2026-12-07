/*
 * Liquid ink button, a plain-JavaScript version of "Liquid Button" from Vengeance UI
 * (https://github.com/Ashutoshx7/VengeanceUI). Original licence:
 *
 * MIT License
 * 
 * Copyright (c) 2025-2026 Ashutoshx7
 * 
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 * 
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 * 
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
(() => {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const NS = 'http://www.w3.org/2000/svg';
  const make = (parent, name, attributes = {}) => {
    const el = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attributes)) el.setAttribute(k, v);
    parent.append(el);
    return el;
  };

  document.querySelectorAll('[data-liquid]').forEach((button, number) => {
    const id = `liquid-${number}`;
    const content = document.createElement('span');
    content.className = 'liquid-label';
    content.append(...button.childNodes);
    // A second copy of the label in the light colour, visible only where the ink is.
    const inverted = content.cloneNode(true);
    inverted.className = 'liquid-label liquid-inverted';
    inverted.setAttribute('aria-hidden', 'true');
    inverted.style.clipPath = inverted.style.webkitClipPath = `url(#${id}-clip)`;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'liquid-ink');
    svg.setAttribute('aria-hidden', 'true');
    const defs = make(svg, 'defs');
    const filter = make(defs, 'filter', { id: `${id}-filter`, x: '-35%', y: '-45%', width: '170%', height: '190%', 'color-interpolation-filters': 'sRGB' });
    const noise = make(filter, 'feTurbulence', { type: 'fractalNoise', baseFrequency: '0.035 0.08', numOctaves: 2, seed: 8, result: 'noise' });
    const bend = make(filter, 'feDisplacementMap', { in: 'SourceGraphic', in2: 'noise', scale: 5, xChannelSelector: 'R', yChannelSelector: 'G' });
    const clip = make(make(defs, 'clipPath', { id: `${id}-clip`, clipPathUnits: 'userSpaceOnUse' }), 'ellipse', { rx: 0, ry: 0 });
    const blob = make(svg, 'ellipse', { class: 'liquid-blob', filter: `url(#${id}-filter)`, rx: 0, ry: 0 });
    const ring = make(svg, 'circle', { class: 'liquid-ring', filter: `url(#${id}-filter)`, r: 0 });
    ring.style.display = 'none';
    button.classList.add('liquid');
    button.append(svg, content, inverted);

    const s = { x: 0, y: 0, radius: 0, velocity: 0, over: false, focus: false, wantSpeed: 0, speed: 0, wantAngle: 0, angle: 0,
      stretch: 1, frame: 0, last: 0, time: 0, jx: 0, jy: 0, phase: 0, progress: 0, rx: 0, ry: 0, escape: 0, peak: .6, dip: .86, pace: 1, pointer: null };
    const size = () => [button.clientWidth, button.clientHeight];
    const point = e => {
      const box = svg.getBoundingClientRect(), [w, h] = size();
      return [clamp((e.clientX - box.left) * w / box.width, 0, w), clamp((e.clientY - box.top) * h / box.height, 0, h)];
    };

    function draw() {
      const [w, h] = size();
      if (!w) return;
      const axis = Math.sqrt(s.stretch), x = s.x + s.jx, y = s.y + s.jy;
      for (const el of [blob, clip]) {
        el.setAttribute('cx', x); el.setAttribute('cy', y);
        el.setAttribute('rx', Math.max(0, s.radius * axis)); el.setAttribute('ry', Math.max(0, s.radius / axis));
        el.setAttribute('transform', `rotate(${s.angle} ${x} ${y})`);
      }
      if (!calm.matches) {
        const breathe = 1 + Math.sin(s.time * 2.5) * .12;
        noise.setAttribute('baseFrequency', `${(.035 * breathe).toFixed(4)} ${(.08 * (2 - breathe)).toFixed(4)}`);
      }
      bend.setAttribute('scale', calm.matches ? 0 : (4.5 + s.speed * 18 + Math.sin(s.time * 4) * 1.5 + (s.phase ? (1 - s.progress) * 18 : 0)).toFixed(2));
      if (!s.phase) { ring.style.display = 'none'; return; }
      const peak = Math.min(w, h) * s.peak, low = peak * s.dip, p = s.progress;
      const [r, opacity, stroke] = s.phase === 1 ? [(1 - (1 - p) ** 3) * peak, .95 - p * .12, 2.6 - p * .3]
        : s.phase === 2 ? [peak - Math.sin(p * Math.PI) * (peak - low), .88, 2.3]
        : [low + p * Math.max(w, h) * .85, Math.max(0, .88 * (1 - p)), Math.max(1, 2.3 * (1 - p * .6))];
      ring.setAttribute('cx', s.rx); ring.setAttribute('cy', s.ry); ring.setAttribute('r', Math.max(0, r)); ring.setAttribute('opacity', opacity);
      ring.style.strokeWidth = `${stroke}px`; ring.style.display = 'block';
    }

    function tick(now) {
      s.frame = 0;
      const dt = s.last ? clamp((now - s.last) / 1000, 1 / 240, 1 / 30) : 1 / 60;
      s.last = now; s.time += dt;
      const [w, h] = size();
      if (!w) return;
      const t = s.time;
      s.jx = calm.matches ? 0 : Math.sin(t * 3.7) * 2.2 + Math.sin(t * 7.1 + 1.2) * 1.4 + Math.cos(t * 11.3) * .8;
      s.jy = calm.matches ? 0 : Math.cos(t * 3.1) * 1.8 + Math.sin(t * 6.3 + 2.4) * 1.2 + Math.sin(t * 13.1) * .6;
      s.speed += (s.wantSpeed - s.speed) * (1 - Math.exp(-dt / .105)); s.wantSpeed = 0;
      const wantStretch = 1 + s.speed * .55 + (s.over && !calm.matches ? Math.sin(t * 2.8) * .04 : 0);
      s.stretch += (wantStretch - s.stretch) * (1 - Math.exp(-dt / .08));
      s.angle += (((s.wantAngle - s.angle + 540) % 360) - 180) * (1 - Math.exp(-dt / .075));
      if (s.phase) {
        s.progress += dt * [0, 3.8, 7.8, 3.5][s.phase] * s.pace;
        if (s.phase === 3) {
          const glide = Math.max(w, h) * 1.55 * dt * s.pace;
          s.rx += Math.cos(s.escape) * glide; s.ry += Math.sin(s.escape) * glide;
        }
        if (s.progress >= 1) { s.phase = (s.phase + 1) % 4; s.progress = 0; }
      }
      const active = s.over || s.focus;
      const reach = Math.max(Math.hypot(s.x, s.y), Math.hypot(w - s.x, s.y), Math.hypot(s.x, h - s.y), Math.hypot(w - s.x, h - s.y));
      const target = active ? reach * Math.sqrt(s.stretch) * 1.14 : 0;
      if (calm.matches) { s.radius = target; s.velocity = 0; s.phase = 0; }
      else { s.velocity += ((target - s.radius) * 150 - s.velocity * 24) * dt; s.radius += s.velocity * dt; }
      if (s.radius < 0) { s.radius = 0; s.velocity = 0; }
      draw();
      if (active || s.phase || s.radius > .1) run();
      else { Object.assign(s, { last: 0, radius: 0, velocity: 0, stretch: 1, speed: 0 }); draw(); }
    }
    const run = () => { if (!s.frame) s.frame = requestAnimationFrame(tick); };

    function move(e) {
      [s.x, s.y] = point(e);
      const now = performance.now();
      if (s.pointer) {
        const dx = e.clientX - s.pointer.x, dy = e.clientY - s.pointer.y, distance = Math.hypot(dx, dy);
        s.wantSpeed = clamp(distance / Math.max(8, now - s.pointer.at) / 1.65, 0, 1);
        if (distance > .5) s.wantAngle = Math.atan2(dy, dx) * 180 / Math.PI;
      }
      s.pointer = { x: e.clientX, y: e.clientY, at: now };
      draw(); run();
    }
    const leave = () => { s.over = false; s.pointer = null; button.classList.remove('pressed'); run(); };

    button.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') { s.over = true; move(e); } });
    button.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { s.over = true; move(e); } });
    button.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') [s.x, s.y] = point(e); leave(); });
    button.addEventListener('pointercancel', leave);
    button.addEventListener('pointerdown', e => {
      s.over = true; button.classList.add('pressed');
      [s.x, s.y] = point(e);
      const [w, h] = size();
      const away = Math.hypot(s.x - w / 2, s.y - h / 2) > 2 ? Math.atan2(s.y - h / 2, s.x - w / 2) : -Math.PI / 2;
      Object.assign(s, { rx: s.x, ry: s.y, phase: 1, progress: 0, peak: .56 + Math.random() * .09, dip: .82 + Math.random() * .08, pace: .92 + Math.random() * .22, escape: away + (Math.random() - .5) * .85 });
      noise.setAttribute('seed', 1 + Math.floor(Math.random() * 9999));
      s.velocity += 130 + Math.random() * 50;
      run();
    });
    button.addEventListener('pointerup', e => { button.classList.remove('pressed'); if (e.pointerType === 'touch') leave(); });
    button.addEventListener('focus', () => { if (button.matches(':focus-visible')) { s.focus = true; [s.x, s.y] = size().map(v => v / 2); run(); } });
    button.addEventListener('blur', () => { s.focus = false; run(); });
    addEventListener('blur', () => { s.focus = false; leave(); });
  });
})();
