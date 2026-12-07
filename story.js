// The first screen shows the whole Mac. Scrolling brings it forward and plays the story:
// everything is a function of the scroll position (0…1), so scrolling back plays it backwards.
(() => {
  const $ = id => document.getElementById(id);
  const story = document.querySelector('.story'), stage = $('stage'), desk = $('desk');
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- drawings ----------
  const line = (d, size = 14, width = 1.8) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const folder = `<svg width="64" height="52" viewBox="0 0 64 52"><path d="M3 9a5 5 0 0 1 5-5h15l6 6h27a5 5 0 0 1 5 5v28a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5Z" fill="#62B4EE"/><rect x="3" y="15" width="58" height="33" rx="5" fill="#8DD0FA"/></svg>`;
  const doc = label => `<svg class="thumb" width="42" height="54" viewBox="0 0 42 54"><path d="M4 0h23l15 15v35a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4Z" fill="#fff"/><path d="M27 0v11a4 4 0 0 0 4 4h11Z" fill="#E7E7EC"/><path d="M8 22h22M8 28h26M8 34h18" stroke="#D5D5DC" stroke-width="2" stroke-linecap="round"/><text x="21" y="47" text-anchor="middle" font-size="9" font-weight="700" fill="#8A8A93" font-family="-apple-system,Arial">${label}</text></svg>`;
  const photo = `<svg class="thumb" width="70" height="50" viewBox="0 0 70 50"><rect width="70" height="50" rx="4" fill="#BFE1F7"/><circle cx="52" cy="14" r="6" fill="#FFD976"/><path d="M0 36 20 19l18 17Z" fill="#7BB58A"/><path d="M14 40 44 22l26 20v4a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4v-8l8-6Z" fill="#4F8F68"/></svg>`;
  const face = `<svg class="thumb" width="44" height="56" viewBox="0 0 44 56"><rect width="44" height="56" rx="4" fill="#D9E4F2"/><circle cx="22" cy="23" r="10" fill="#C89577"/><path d="M11 22c0-17 22-17 22 0-4-7-18-7-22 0Z" fill="#33251F"/><path d="M5 56c2-27 32-27 34 0Z" fill="#33496B"/></svg>`;
  const video = `<svg class="thumb" width="70" height="46" viewBox="0 0 70 46"><rect width="70" height="46" rx="4" fill="#2B2F3A"/><path d="M29 15v16l14-8Z" fill="#fff"/></svg>`;
  const art = { folder, photo, video, face, PDF: doc('PDF'), DOCX: doc('DOCX'), XLSX: doc('XLSX'), ZIP: doc('ZIP'), TXT: doc('TXT') };

  /** Dock icons in the Mac's style: our own drawings, with depth and light. */
  function dockIcons() {
    const grad = (id, top, bottom) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>`;
    const tile = (id, top, bottom, art, defs = '') => `<i><svg viewBox="0 0 100 100"><defs>${grad(id, top, bottom)}${defs}</defs><rect x="2" y="2" width="96" height="96" rx="23" fill="url(#${id})"/><rect x="2.7" y="2.7" width="94.6" height="94.6" rx="22.4" fill="none" stroke="#000" stroke-opacity=".1" stroke-width="1.2"/><path d="M4.5 26C6 12 13 4.5 27 3.6h46c14 .9 21 8.4 22.500 22.400C91 13 83 6.200 72 5.600H28C17 6.200 9 13 4.500 26Z" fill="#fff" opacity=".35"/>${art}</svg></i>`;
    const ticks = Array.from({ length: 48 }, (_, n) => `<path d="M50 ${n % 4 ? 17.5 : 16}V${n % 4 ? 20.5 : 22.5}" transform="rotate(${n * 7.5} 50 50)"/>`).join('');
    const teeth = (r1, r2, count, width) => Array.from({ length: count }, (_, n) => `<rect x="${50 - width / 2}" y="${50 - r2}" width="${width}" height="${r2 - r1 + 2}" rx="1.4" transform="rotate(${n * 360 / count} 50 50)"/>`).join('');
    return [
      // Files
      tile('dFiles', '#F7FAFD', '#D8E2EE', `<path d="M17 33a6 6 0 0 1 6-6h17l7 7h30a6 6 0 0 1 6 6v6H17Z" fill="#2F8FE0"/><rect x="17" y="39" width="66" height="38" rx="6" fill="url(#dFolder)" filter="drop-shadow(0 -1px 1.5px rgba(0,40,90,.25))"/><path d="M19 41.5h62" stroke="#fff" stroke-opacity=".6" stroke-width="1.4"/>`, grad('dFolder', '#8CD6FF', '#3FA3EE')),
      // Browser
      tile('dWeb', '#FFFFFF', '#DEE3EA', `<circle cx="50" cy="50" r="38" fill="url(#dDial)" stroke="#fff" stroke-width="2.5"/><g stroke="#fff" stroke-width="1.100" opacity=".85">${ticks}</g><path d="M73 27 55 55 45 45Z" fill="#FF4A3D"/><path d="M27 73 45 45l10 10Z" fill="#F4F6F8"/>`, grad('dDial', '#35C6F7', '#1D62E0')),
      // Mail
      tile('dMail', '#3CCBFD', '#1B6CF0', `<rect x="17" y="29" width="66" height="43" rx="7" fill="url(#dEnv)" filter="drop-shadow(0 2px 2.5px rgba(0,30,90,.3))"/><path d="M19 33l27 22q4 3 8 0l27-22M19 69l22-20M81 69 59 49" fill="none" stroke="#8FAFD6" stroke-width="2"/>`, grad('dEnv', '#FFFFFF', '#DCE8F7')),
      // Messages
      tile('dChat', '#6BF07A', '#14B83A', `<path d="M50 22c-19 0-34 11.5-34 26 0 8.500 5 15.500 13 20.500-.8 4.500-3.500 8-6.500 10.500 7 .2 12.500-2.200 16-5.200 3.600.8 7.500 1.200 11.500 1.200 19 0 34-12 34-27S69 22 50 22Z" fill="url(#dBub)" filter="drop-shadow(0 2px 2.5px rgba(0,60,20,.28))"/>`, grad('dBub', '#FFFFFF', '#E3F7E6')),
      // Calendar
      tile('dCal', '#FFFFFF', '#ECECEF', `<text x="50" y="30" text-anchor="middle" font-size="16" font-weight="600" fill="#FF3B30" font-family="-apple-system,Helvetica">SAT</text><text x="50" y="76" text-anchor="middle" font-size="48" font-weight="300" fill="#1C1C1E" font-family="-apple-system,Helvetica">28</text>`),
      // Notes
      tile('dNote', '#FFFFFF', '#F1EFE8', `<path d="M2 32V25C2 12 12 2 25 2h50c13 0 23 10 23 23v7Z" fill="url(#dHead)"/><path d="M2 32.600h96" stroke="#C99A12" stroke-opacity=".45" stroke-width="1.200"/><path d="M15 49h70M15 63h70M15 77h70" stroke="#D3D1CB" stroke-width="1.600"/><path d="M15 40h70" stroke="#B9B7B0" stroke-width="1.200" stroke-dasharray="1.5 4"/>`, grad('dHead', '#FFE070', '#F9BE1E')),
      // Music
      tile('dMusic', '#FF6B81', '#F5213F', `<path d="M40 33.5 73 26.5a2.500 2.500 0 0 1 3 2.500v35.500c0 6-5.500 9.500-11 9.500s-9-3-9-7 3.500-7.500 9-8c2.200-.2 4 .1 5.500.6V40.500l-26 5.600V71c0 6-5.500 9.500-11 9.500s-9-3-9-7 3.500-7.500 9-8c2.200-.2 4 .1 5.500.6V37a3.600 3.600 0 0 1 4-3.500Z" fill="#fff" filter="drop-shadow(0 2px 2.5px rgba(90,0,20,.3))"/>`),
      // Settings
      tile('dGear', '#E9EAEE', '#9A9DA6', `<g filter="drop-shadow(0 2px 2px rgba(0,0,0,.28))"><g fill="url(#dMetal)">${teeth(32, 39, 36, 3.6)}<circle cx="50" cy="50" r="33.500"/></g><circle cx="50" cy="50" r="27" fill="#C9CBD2"/><g fill="url(#dMetal)">${teeth(8, 27, 3, 6.5)}<circle cx="50" cy="50" r="10"/></g><circle cx="50" cy="50" r="4" fill="#C9CBD2"/></g>`, grad('dMetal', '#5D606A', '#2E3037')),
      '<b></b>',
      // Bin
      `<i><svg viewBox="0 0 100 100"><defs>${grad('dBin', '#FDFDFE', '#C5C9D2')}</defs><path d="M23 24h54l-6.500 63a8 8 0 0 1-8 7h-25a8 8 0 0 1-8-7Z" fill="url(#dBin)" fill-opacity=".86" stroke="#8E929D" stroke-width="1.200"/><path d="${[31, 40.5, 50, 59.5, 69].map(x => `M${x} 33 ${50 + (x - 50) * .82} 85`).join('')}" stroke="#9EA3AE" stroke-width="2.200" stroke-linecap="round" opacity=".7"/><ellipse cx="50" cy="24" rx="29" ry="7" fill="#EEF0F3" stroke="#8E929D" stroke-width="1.400"/><ellipse cx="50" cy="24" rx="24" ry="4.600" fill="#8D929D" opacity=".55"/></svg></i>`,
    ].join('');
  }

  $('menubar').innerHTML = `<svg width="12" height="12"><circle cx="6" cy="6" r="6" fill="#111113"/></svg><b>Finder</b><span>File</span><span>Edit</span><span>View</span><span>Go</span><i></i><img src="assets/icon.png?v=2" alt="" width="19" height="19">${line('M3 9a14 14 0 0 1 18 0M6.5 13a9 9 0 0 1 11 0M10 17a4 4 0 0 1 4 0', 15)}<svg width="25" height="13" viewBox="0 0 25 13"><rect x=".7" y=".7" width="21" height="11.6" rx="3.4" fill="none" stroke="#111113" stroke-opacity=".5" stroke-width="1.2"/><rect x="2.6" y="2.6" width="15" height="7.8" rx="2" fill="#111113"/><path d="M23.4 4.5v4" stroke="#111113" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/></svg><span>Sat 9:41</span>`;
  const places = [['Recents', 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18'], ['Applications', 'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z'], ['Desktop', 'M3 5h18v12H3zM9 21h6'], ['Downloads', 'M12 7v9M8 12l4 4 4-4M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20'], ['Decay', 'M7 4h10M7 20h10M8.5 4c0 5 7 5 7 8s-7 3-7 8M15.5 4c0 5-7 5-7 8s7 3 7 8']];
  $('side').innerHTML = `<div class="lights"><i></i><i></i><i></i></div><em>Favorites</em>${places.map(([n, d]) => `<span class="${n === 'Decay' ? 'on' : ''}">${line(d)}${n}</span>`).join('')}<em>Locations</em><span>${line('M4 6h16v12H4zM8 14h.01')}Macintosh HD</span>`;
  $('tools').innerHTML = line('M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z') + line('M12 3v12M8 7l4-4 4 4M6 12v8h12v-8') + line('M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4');
  $('dock').innerHTML = dockIcons();

  // ---------- the example (sizes are examples) ----------
  const scene = { result: 'screenshot.png', before: '2.4 MB', after: 'freed', pick: 2,
    wheel: [['30 min', 'Lifetime'], ['1 hour', 'Lifetime'], ['1 day', 'Lifetime'], ['1 week', 'Lifetime'], ['Custom', 'Pick a date'], ['Pin', 'Keep forever'], ['Trash now', 'Skip timer'], ['More', 'Settings']] };
  const files = [['invoice-march.pdf', '2h left', 'PDF'], ['teaser-final-v2.mp4', '3d left', 'video'], ['signature.jpg', 'pinned', 'face'], ['notes.txt', '6d left', 'TXT'], ['backup.xlsx', '12h left', 'XLSX'], ['resume-old.pdf', '30m left', 'PDF'], ['cover-letter.docx', '1d left', 'DOCX'], ['samples.zip', '5h left', 'ZIP'], ['photo.png', '9m left', 'photo'], ['scan-2019.pdf', '1w left', 'PDF'], ['archive-old.zip', '2w left', 'ZIP']].map(([name, size, kind]) => ({ name, size, kind }));
  const original = { name: 'screenshot.png', size: scene.before, kind: 'photo' };

  const captions = [
    ['Drag a file to the corner', 'Anything in your Decay folder is on the clock.'],
    ['Pick how long it lives', 'Thirty minutes, a day, a week. You decide once.'],
    ['Drop it on 1 day', 'Decay counts it down, right on your Mac.'],
    ['Gone, storage back', 'The file moved to the Trash. The space is yours again.'],
  ];

  const layouts = {
    wide: { w: 1200, h: 700, finder: [70, 66, 800, 520], side: 176, columns: 5, others: 6, wheel: [985, 462], mascot: [1148, 644], card: [868, 372] },
    tall: { w: 600, h: 800, finder: [20, 52, 560, 440], side: 160, columns: 3, others: 2, wheel: [380, 590], mascot: [540, 745], card: [270, 455] },
  };
  let layout, list, source;
  const place = (el, x, y) => { el.style.left = x + 'px'; el.style.top = y + 'px'; };
  const slot = i => {
    const width = layout.finder[2] - layout.side, step = (width - 24 - 104) / (layout.columns - 1);
    return [12 + (i % layout.columns) * step, 8 + Math.floor(i / layout.columns) * (layout === layouts.wide ? 128 : 124)];
  };
  const centre = i => { const [x, y] = slot(i); return [layout.finder[0] + layout.side + x + 52, layout.finder[1] + 52 + y + 32]; };

  function build() {
    layout = layouts[innerWidth < 760 ? 'tall' : 'wide'];
    const wide = layout === layouts.wide;
    desk.style.width = layout.w + 'px'; desk.style.height = layout.h + 'px';
    $('dock').style.display = wide ? '' : 'none';
    const finder = $('finder');
    place(finder, layout.finder[0], layout.finder[1]);
    finder.style.width = layout.finder[2] + 'px'; finder.style.height = layout.finder[3] + 'px';
    finder.style.gridTemplateColumns = `${layout.side}px 1fr`;
    // Every file carries its remaining time under its name; the dragged screenshot sits last.
    list = wide ? [...files, original] : [...files.slice(0, 6), original];
    source = list.indexOf(original);
    $('files').innerHTML = list.map((f, i) => { const [x, y] = slot(i); return `<div class="file" style="left:${x}px;top:${y}px"><div class="art">${art[f.kind]}</div><span>${f.name}</span><small>${f.size || ''}</small></div>`; }).join('');
    place($('mascot'), layout.mascot[0] - 32, layout.mascot[1] - 32);
    place($('wheel'), layout.wheel[0] - 175, layout.wheel[1] - 175);
    place($('progress'), layout.card[0], layout.card[1] + 66);
    place($('done'), layout.card[0], layout.card[1]);
    const at = (r, deg) => [175 + r * Math.cos(deg * Math.PI / 180), 175 - r * Math.sin(deg * Math.PI / 180)];
    const lines = scene.wheel.map((_, i) => { const a = 90 - i * 45 - 22.5, [x1, y1] = at(84, a), [x2, y2] = at(163, a); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; }).join('');
    $('wheel').innerHTML = `<svg class="lines" width="350" height="350" stroke="#EAEAEE" stroke-width="1.5" stroke-linecap="round">${lines}</svg>`
      + scene.wheel.map(([title, sub], i) => { const [x, y] = at(125, 90 - i * 45); return `<div class="slice" style="left:${x - 39}px;top:${y - 23}px">${title}<small>${sub}</small></div>`; }).join('')
      + '<div class="hub" id="hub"></div>';
  }

  // ---------- movement ----------
  const clamp = v => Math.max(0, Math.min(1, v));
  const part = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const back = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
  const mix = (a, b, t) => a + (b - a) * t;
  const between = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  const arc = (a, b, t, bend) => { const [x, y] = between(a, b, t); return [x, y - Math.sin(t * Math.PI) * bend]; };
  const show = (el, t) => { el.style.opacity = t; el.style.transform = `translateY(${(1 - t) * 12}px) scale(${.96 + .04 * t})`; };
  const icon = (el, width, gulp = 0) => {
    if (!el.firstChild) el.innerHTML = '<img src="assets/icon.png?v=2" alt="" draggable="false">';
    el.firstChild.style.cssText = `display:block;width:${width}px;height:${width}px;transform:scale(${1 + gulp * .1},${1 - gulp * .08})`;
  };

  /** At first the Mac sits well below the headline and may run off the bottom; then it moves up and shows in full. */
  function frame(intro) {
    const W = innerWidth, H = $('pin').clientHeight, side = W < 760 ? 12 : 32;
    const hero = $('hero'), top = hero.offsetTop + hero.offsetHeight + Math.max(40, Math.min(84, H * .075));
    // About three quarters of the Mac shows on the first screen.
    const first = Math.min((W - side * 2) / layout.w, Math.max(W < 760 ? 0 : .5, (H - top) / (layout.h * .74)), W < 760 ? 1 : (W * .66) / layout.w, 1);
    const head = $('caption').offsetTop + $('caption').offsetHeight + 18;
    const later = Math.min((W - side * 2) / layout.w, (H - head - 20) / layout.h, 1.15);
    const scale = mix(Math.max(first, .2), later, intro);
    const y = mix(top, head + Math.max(0, (H - head - 20 - layout.h * later) / 2), intro);
    // Sized with zoom, never transform: scale(), so the browser draws the Mac at its real size instead of stretching a bitmap.
    // The position lands on whole device pixels for the same reason.
    const snap = v => Math.round(v * devicePixelRatio) / devicePixelRatio;
    desk.style.zoom = scale;
    stage.style.transform = `translate(${snap((document.documentElement.clientWidth - layout.w * scale) / 2)}px,${snap(y)}px)`;
    hero.style.opacity = 1 - part(intro, 0, .55);
    hero.style.transform = `translateY(${-60 * intro}px)`;
    hero.style.visibility = intro > .6 ? 'hidden' : '';
    $('caption').style.opacity = part(intro, .6, 1);
  }

  function render(p) {
    const intro = ease(part(p, 0, .16)), t = part(p, .13, .97);
    const k = { reach: [.02, .13], drag: [.15, .35], open: [.30, .43], aim: [.42, .54], drop: [.57, .66], work: [.66, .77], done: [.77, .85], click: [.90, .98] };
    const from = centre(source), dot = layout.mascot, rest = [layout.w * .56, layout.h * .72];
    const angle = (90 - scene.pick * 45) * Math.PI / 180;
    const target = [layout.wheel[0] + 125 * Math.cos(angle), layout.wheel[1] - 125 * Math.sin(angle)];
    const copy = [layout.card[0] + 224, layout.card[1] + 201];
    const reach = ease(part(t, ...k.reach)), drag = ease(part(t, ...k.drag)), open = part(t, ...k.open),
      aim = ease(part(t, ...k.aim)), drop = ease(part(t, ...k.drop)), work = part(t, ...k.work),
      done = ease(part(t, ...k.done)), click = part(t, ...k.click);

    let at = arc(rest, from, reach, 40);
    if (drag > 0) at = arc(from, [dot[0] - 6, dot[1] - 8], drag, 80);
    if (aim > 0) at = arc([dot[0] - 6, dot[1] - 8], target, aim, 18);
    if (done > 0) at = arc(target, [copy[0] + 26, copy[1] + 44], done, -10);
    if (click > 0) at = between([copy[0] + 26, copy[1] + 44], copy, ease(part(click, 0, .5)));
    place($('cursor'), at[0] - 2, at[1] - 2);
    const ring = part(click, .45, .85);
    $('ring').style.opacity = ring > 0 && ring < 1 ? 1 - ring : 0;
    $('ring').style.transform = `scale(${.4 + ring})`;

    const ghost = $('ghost');
    if (!ghost.firstChild) ghost.innerHTML = art.photo;
    const swallow = between([at[0] - 12, at[1] + 2], [layout.wheel[0] - 35, layout.wheel[1] - 50], drop);
    place(ghost, ...(drop > 0 ? swallow : [at[0] - 12, at[1] + 2]));
    ghost.style.opacity = part(t, k.drag[0], k.drag[0] + .02) * (drop < 1 ? .92 : 0);
    ghost.style.transform = `scale(${1 - drop * .85}) rotate(${-7 + drop * 7}deg)`;

    const closing = part(work, 0, .35), shown = open * (1 - closing);
    const grow = open <= 0 ? .14 : Math.max(.14, back(open)) * (1 - closing * .85);
    const shift = 1 - Math.min(1, grow), wheel = $('wheel');
    wheel.style.opacity = Math.min(1, shown * 2.5);
    wheel.style.transform = `translate(${(dot[0] - layout.wheel[0]) * shift}px,${(dot[1] - layout.wheel[1]) * shift}px) scale(${grow})`;
    wheel.querySelectorAll('.slice').forEach((el, i) => el.classList.toggle('on', i === scene.pick && aim > .82 && closing < 1));
    const gulp = a => Math.abs(Math.sin(a));
    icon($('hub'), 104, drop > .5 && closing < 1 ? gulp(t * 260) : 0);
    icon($('mascot'), 64, work > 0 && done < 1 ? gulp(work * 14) : 0);
    $('mascot').style.opacity = shown > .5 && done < .5 ? 0 : 1;

    show($('progress'), part(work, .2, .4) * (1 - part(done, 0, .35)));
    icon($('progress').querySelector('.mface'), 60, gulp(work * 14));
    const left = 1 - part(work, .3, 1), mins = Math.max(1, Math.ceil(left * 24 * 60)), hh = Math.floor(mins / 60), mm = mins % 60;
    $('progName').textContent = original.name + ' · ' + (hh ? hh + 'h ' : '') + mm + 'm left';
    $('barFill').style.width = left * 100 + '%';
    show($('done'), part(done, .35, 1));
    icon($('done').querySelector('.mface'), 60);
    $('doneName').textContent = scene.result;
    $('oldSize').textContent = scene.before; $('newSize').textContent = scene.after;
    $('copy').textContent = click > .55 ? 'Undone' : 'Undo';
    $('copy').classList.toggle('pressed', click > .55);

    // The expired file fades out of the folder; nothing new appears in its place.
    const els = $('files').children;
    els[source].classList.toggle('sel', reach > .95 && done < .5);
    els[source].style.opacity = 1 - done;
    els[source].style.transform = `scale(${1 - .25 * done})`;

    const step = t >= k.done[0] ? 3 : t >= k.aim[0] ? 2 : t >= k.open[0] + .02 ? 1 : 0;
    if ($('capTitle').textContent !== captions[step][0]) { $('capTitle').textContent = captions[step][0]; $('capText').textContent = captions[step][1]; }
    frame(intro);
  }

  // The story plays only on the way down. As soon as the visitor scrolls up, the long section folds away,
  // so they go straight back to the first screen. Back at the very top it is ready to play again.
  let folded = false, furthest = 0, lastY = scrollY, upward = 0;
  let shownAt = null, running = 0;
  const length = () => Math.max(1, story.offsetHeight - $('pin').clientHeight);
  const wanted = () => {
    if (still.matches || folded) return 0;
    furthest = Math.max(furthest, clamp(-story.getBoundingClientRect().top / length()));
    return furthest;
  };
  function tick() {
    const goal = wanted();
    shownAt = shownAt === null || Math.abs(goal - shownAt) < .0006 ? goal : shownAt + (goal - shownAt) * .16;
    render(shownAt);
    running = shownAt === goal ? 0 : requestAnimationFrame(tick);
  }
  const wake = () => { if (!running) running = requestAnimationFrame(tick); };
  const jump = y => scrollTo({ top: y, behavior: 'instant' });

  function fold() {
    if (folded || still.matches) return;
    const removed = length(), y = scrollY;
    if (y <= 0) return;
    folded = true; furthest = 0;
    story.style.height = $('pin').clientHeight + 'px';
    // Below the story the page stays exactly where it was; inside it, go to the top.
    const inside = y < removed;
    jump(inside ? 0 : y - removed);
    shownAt = 0; render(0);
    if (inside) $('pin').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' });
    lastY = scrollY;
  }
  function unfold() {
    if (!folded) return;
    folded = false; furthest = 0; shownAt = 0;
    story.style.height = '';
    render(0);
  }

  addEventListener('scroll', () => {
    const y = scrollY, moved = y - lastY;
    lastY = y;
    // A few pixels of wobble are not "going up".
    upward = moved < 0 ? upward - moved : 0;
    if (y <= 1) { unfold(); upward = 0; }
    else if (upward > 12) { upward = 0; fold(); }
    wake();
  }, { passive: true });

  // Menu links that lead upwards fold the story first, so nothing replays on the way.
  document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', event => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    if (target.id === 'top' || target === story) {
      if (scrollY > 1) { fold(); jump(0); unfold(); }
      // "How it works" goes on into the animation.
      if (target === story && !still.matches) scrollTo({ top: length() * .75, behavior: 'smooth' });
      return;
    }
    if (target.getBoundingClientRect().top < 0) fold();
    target.scrollIntoView({ behavior: 'smooth' });
  }));

  addEventListener('resize', () => { build(); if (folded) story.style.height = $('pin').clientHeight + 'px'; shownAt = null; tick(); });
  addEventListener('load', () => { shownAt = null; tick(); });
  build(); tick();
  // Lets a test draw any moment.
  window.decayStory = { render, state: () => ({ y: Math.round(scrollY), folded, shown: +(shownAt ?? 0).toFixed(3), height: story.offsetHeight }) };
})();
