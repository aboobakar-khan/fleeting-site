/* Menu bar light, a plain-JavaScript version of "Spotlight Navbar" from Vengeance UI
 * (https://github.com/Ashutoshx7/VengeanceUI), MIT License, Copyright (c) 2025-2026 Ashutoshx7.
 * Permission notice: see liquid.js. */
(() => {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  const links = [...nav.querySelectorAll('a')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /** A value that springs towards its target and writes itself into a CSS variable. */
  function spring(variable) {
    let value = 0, speed = 0, target = 0, frame = 0, last = 0;
    const write = () => nav.style.setProperty(variable, `${value}px`);
    const step = now => {
      const dt = Math.min(1 / 30, last ? (now - last) / 1000 : 1 / 60);
      last = now;
      speed += ((target - value) * 200 - speed * 20) * dt;
      value += speed * dt;
      const settled = Math.abs(target - value) < .2 && Math.abs(speed) < .5;
      if (settled) { value = target; speed = 0; last = 0; }
      write();
      frame = settled ? 0 : requestAnimationFrame(step);
    };
    return {
      to(x) { target = x; if (calm.matches) { this.set(x); } else if (!frame) frame = requestAnimationFrame(step); },
      set(x) { cancelAnimationFrame(frame); frame = 0; last = 0; speed = 0; value = target = x; write(); },
    };
  }
  const spotlight = spring('--spotlight-x'), ambience = spring('--ambience-x');
  const middle = link => { const a = link.getBoundingClientRect(), b = nav.getBoundingClientRect(); return a.left - b.left + a.width / 2; };

  let active = null;
  function choose(link, force) {
    if (link === active && !force) return;
    active = link;
    links.forEach(l => l.classList.toggle('active', l === link));
    nav.classList.toggle('marked', !!link);
    if (link) ambience.to(middle(link));
  }

  nav.addEventListener('mousemove', e => { nav.classList.add('lit'); spotlight.set(e.clientX - nav.getBoundingClientRect().left); });
  nav.addEventListener('mouseleave', () => { nav.classList.remove('lit'); if (active) spotlight.to(middle(active)); });

  // The current item follows what is on screen (only on the main page).
  const sections = links.map(l => l.hash && l.getAttribute('href').startsWith('#') ? document.querySelector(l.hash) : null);
  let held = 0;
  function follow() {
    if (!sections[0] || Date.now() < held) return;
    let current = links[0];
    sections.forEach((section, i) => {
      if (i > 0 && section && section.getBoundingClientRect().top < innerHeight * .5) current = links[i];
    });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) current = links[links.length - 1];
    choose(current);
  }
  links.forEach(link => link.addEventListener('click', () => { held = Date.now() + 900; choose(link); setTimeout(follow, 950); }));
  addEventListener('scroll', follow, { passive: true });
  addEventListener('resize', () => { if (active) ambience.set(middle(active)); });
  addEventListener('load', () => { follow(); if (active) ambience.set(middle(active)); });
})();
