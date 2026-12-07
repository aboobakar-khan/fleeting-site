// The first screen shows the whole Mac. Scrolling brings it forward and plays the story:
// everything is a function of the scroll position (0…1), so scrolling back plays it backwards.
// The story: a file finishes downloading, the Save dialog picks the Decay folder, the folder's
// timer wheel opens on the new file, a lifetime is chosen, and later the file expires to the Trash.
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
      tile('dFiles', '#F7FAFD', '#D8E2EE', `<path d="M17 33a6 6 0 0 1 6-6h17l7 7h30a6 6 0 0 1 6 6v6H17Z" fill="#2F8FE0"/><rect x="17" y="39" width="66" height="38" rx="6" fill="url(#dFolder)" filter="drop-shadow(0 -1px 1.5px rgba(0,40,90,.25))"/><path d="M19 41.5h62" stroke="#fff" stroke-opacity=".6" stroke-width="1.4"/>`, grad('dFolder', '#8CD6FF', '#3FA3EE')),
      tile('dWeb', '#FFFFFF', '#DEE3EA', `<circle cx="50" cy="50" r="38" fill="url(#dDial)" stroke="#fff" stroke-width="2.5"/><g stroke="#fff" stroke-width="1.100" opacity=".85">${ticks}</g><path d="M73 27 55 55 45 45Z" fill="#FF4A3D"/><path d="M27 73 45 45l10 10Z" fill="#F4F6F8"/>`, grad('dDial', '#35C6F7', '#1D62E0')),
      tile('dMail', '#3CCBFD', '#1B6CF0', `<rect x="17" y="29" width="66" height="43" rx="7" fill="url(#dEnv)" filter="drop-shadow(0 2px 2.5px rgba(0,30,90,.3))"/><path d="M19 33l27 22q4 3 8 0l27-22M19 69l22-20M81 69 59 49" fill="none" stroke="#8FAFD6" stroke-width="2"/>`, grad('dEnv', '#FFFFFF', '#DCE8F7')),
      tile('dChat', '#6BF07A', '#14B83A', `<path d="M50 22c-19 0-34 11.5-34 26 0 8.500 5 15.500 13 20.500-.8 4.500-3.500 8-6.500 10.500 7 .2 12.500-2.200 16-5.200 3.600.8 7.500 1.200 11.500 1.200 19 0 34-12 34-27S69 22 50 22Z" fill="url(#dBub)" filter="drop-shadow(0 2px 2.5px rgba(0,60,20,.28))"/>`, grad('dBub', '#FFFFFF', '#E3F7E6')),
      tile('dCal', '#FFFFFF', '#ECECEF', `<text x="50" y="30" text-anchor="middle" font-size="16" font-weight="600" fill="#FF3B30" font-family="-apple-system,Helvetica">SAT</text><text x="50" y="76" text-anchor="middle" font-size="48" font-weight="300" fill="#1C1C1E" font-family="-apple-system,Helvetica">28</text>`),
      tile('dNote', '#FFFFFF', '#F1EFE8', `<path d="M2 32V25C2 12 12 2 25 2h50c13 0 23 10 23 23v7Z" fill="url(#dHead)"/><path d="M2 32.600h96" stroke="#C99A12" stroke-opacity=".45" stroke-width="1.200"/><path d="M15 49h70M15 63h70M15 77h70" stroke="#D3D1CB" stroke-width="1.600"/><path d="M15 40h70" stroke="#B9B7B0" stroke-width="1.200" stroke-dasharray="1.5 4"/>`, grad('dHead', '#FFE070', '#F9BE1E')),
      tile('dMusic', '#FF6B81', '#F5213F', `<path d="M40 33.5 73 26.5a2.500 2.500 0 0 1 3 2.500v35.500c0 6-5.500 9.500-11 9.500s-9-3-9-7 3.500-7.500 9-8c2.200-.2 4 .1 5.500.6V40.500l-26 5.600V71c0 6-5.500 9.500-11 9.500s-9-3-9-7 3.500-7.500 9-8c2.200-.2 4 .1 5.500.6V37a3.600 3.600 0 0 1 4-3.500Z" fill="#fff" filter="drop-shadow(0 2px 2.5px rgba(90,0,20,.3))"/>`),
      tile('dGear', '#E9EAEE', '#9A9DA6', `<g filter="drop-shadow(0 2px 2px rgba(0,0,0,.28))"><g fill="url(#dMetal)">${teeth(32, 39, 36, 3.6)}<circle cx="50" cy="50" r="33.500"/></g><circle cx="50" cy="50" r="27" fill="#C9CBD2"/><g fill="url(#dMetal)">${teeth(8, 27, 3, 6.5)}<circle cx="50" cy="50" r="10"/></g><circle cx="50" cy="50" r="4" fill="#C9CBD2"/></g>`, grad('dMetal', '#5D606A', '#2E3037')),
      '<b></b>',
      `<i><svg viewBox="0 0 100 100"><defs>${grad('dBin', '#FDFDFE', '#C5C9D2')}</defs><path d="M23 24h54l-6.500 63a8 8 0 0 1-8 7h-25a8 8 0 0 1-8-7Z" fill="url(#dBin)" fill-opacity=".86" stroke="#8E929D" stroke-width="1.200"/><path d="${[31, 40.5, 50, 59.5, 69].map(x => `M${x} 33 ${50 + (x - 50) * .82} 85`).join('')}" stroke="#9EA3AE" stroke-width="2.200" stroke-linecap="round" opacity=".7"/><ellipse cx="50" cy="24" rx="29" ry="7" fill="#EEF0F3" stroke="#8E929D" stroke-width="1.400"/><ellipse cx="50" cy="24" rx="24" ry="4.600" fill="#8D929D" opacity=".55"/></svg></i>`,
    ].join('');
  }

  $('menubar').innerHTML = `<svg width="12" height="12"><circle cx="6" cy="6" r="6" fill="#111113"/></svg><b>Safari</b><span>File</span><span>Edit</span><span>View</span><span>Go</span><i></i><img src="assets/icon.png?v=2" alt="" width="19" height="19">${line('M3 9a14 14 0 0 1 18 0M6.5 13a9 9 0 0 1 11 0M10 17a4 4 0 0 1 4 0', 15)}<svg width="25" height="13" viewBox="0 0 25 13"><rect x=".7" y=".7" width="21" height="11.6" rx="3.4" fill="none" stroke="#111113" stroke-opacity=".5" stroke-width="1.2"/><rect x="2.6" y="2.6" width="15" height="7.8" rx="2" fill="#111113"/><path d="M23.4 4.5v4" stroke="#111113" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/></svg><span>Sat 9:41</span>`;
  $('dock').innerHTML = dockIcons();

  // ---------- the example (sizes are examples) ----------
  const scene = { result: 'screenshot.png', before: '2.4 MB', after: 'freed', pick: 2,
    wheel: [['30 min', 'Lifetime'], ['1 hour', 'Lifetime'], ['1 day', 'Lifetime'], ['1 week', 'Lifetime'], ['Custom', 'Pick a date'], ['Pin', 'Keep forever'], ['Trash now', 'Skip timer'], ['More', 'Settings']] };
  const original = { name: 'screenshot.png', size: scene.before };

  const captions = [
    ['Save it into Decay', 'A download asks where to go. Point it at the folder that cleans itself.'],
    ['Pick how long it lives', 'Right there on the spot. No Finder, no settings.'],
    ['Set, and certain', 'No reminders, no chores. It deletes itself when the time comes.'],
    ['It counts down quietly', 'The file knows its time. You get to forget about it.'],
    ['Gone, storage back', 'The file moved to the Trash. The space is yours again.'],
  ];

  const layouts = {
    wide: { w: 1200, h: 700, safari: [240, 56, 720, 500], dlg: [330, 92, 540, 356], card: [700, 300] },
    tall: { w: 600, h: 800, safari: [20, 52, 560, 500], dlg: [30, 78, 540, 356], card: [270, 470] },
  };
  let layout, sc, decayRowAt, saveAt, copyAt;
  const place = (el, x, y) => { el.style.left = x + 'px'; el.style.top = y + 'px'; };

  function build() {
    layout = layouts[innerWidth < 760 ? 'tall' : 'wide'];
    const wide = layout === layouts.wide;
    desk.style.width = layout.w + 'px'; desk.style.height = layout.h + 'px';
    $('dock').style.display = wide ? '' : 'none';
    $('finder').style.display = 'none';
    const [sx, sy, sw, sh] = layout.safari, [dx, dy, dw, dh] = layout.dlg;
    const safari = $('safari');
    place(safari, sx, sy); safari.style.width = sw + 'px'; safari.style.height = sh + 'px';
    const scenery = `<svg width="560" height="300" viewBox="0 0 560 300"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7B267"/><stop offset=".55" stop-color="#E97A6B"/><stop offset="1" stop-color="#8E5E8A"/></linearGradient><linearGradient id="lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7E5A82"/><stop offset="1" stop-color="#3E3A5D"/></linearGradient></defs><rect width="560" height="190" fill="url(#sky)"/><circle cx="388" cy="128" r="34" fill="#FFE3A3"/><circle cx="388" cy="128" r="46" fill="#FFE3A3" opacity=".25"/><path d="M0 190 110 92l70 62 84-88 110 124Z" fill="#5C4A6E"/><path d="M180 190 296 78l96 84 60-44 108 72Z" fill="#43395A"/><rect y="190" width="560" height="110" fill="url(#lake)"/><path d="M340 210h96l-14 8h-68Z" fill="#FFE3A3" opacity=".5"/><path d="M352 230h72l-10 6h-52Z" fill="#FFE3A3" opacity=".3"/><path d="M0 190h560" stroke="#2E2A44" stroke-width="3"/></svg>`;
    safari.innerHTML = `
      <div class="stbar">
        <div class="lights"><i></i><i></i><i></i></div>
        <span class="sarrows">${line('M15 6l-6 6 6 6', 15, 2.2)}${line('M9 6l6 6-6 6', 15, 2.2)}</span>
        <span class="urlpill"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>stocklight.site/photos/mountain-lake</span>
        <span class="stools">${line('M12 3v12M8 7l4-4 4 4M6 12v8h12v-8', 15, 2)}</span>
        <span class="dlpill"><svg width="19" height="19" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#D9D9DE" stroke-width="3"/><circle id="dlRing" cx="12" cy="12" r="9" fill="none" stroke="#0A6CF0" stroke-width="3" stroke-linecap="round" stroke-dasharray="56.55" stroke-dashoffset="56.55" transform="rotate(-90 12 12)"/></svg></span>
      </div>
      <div class="sweb">
        <div class="snav"><b>stocklight</b><span>Explore</span><span>Collections</span><span>Licensing</span><i></i><span class="sjoin">Join free</span></div>
        <div class="sbody">
          <div class="sphoto">${scenery}</div>
          <div class="smeta">
            <strong>Mountain lake at dusk</strong>
            <span class="sby">by A. Rahim · Free to use</span>
            <span class="sbtn">⭳ Download</span>
            <small>PNG · 2400 × 1600 · 2.4 MB</small>
          </div>
        </div>
      </div>
      <div class="dlpop"><i>${photo}</i><div><b>screenshot.png</b><span id="dlState">2.4 MB</span></div></div>
      <div class="sdim" id="sdim"></div>`;
    sc = [sx + sw / 2, sy + sh / 2];
    const dlg = $('saveas');
    place(dlg, dx, dy); dlg.style.width = dw + 'px'; dlg.style.height = dh + 'px';
    const row = (name, d, id) => `<span class="srow" ${id ? `id="${id}"` : ''}>${line(d, 15)}${name}</span>`;
    dlg.innerHTML = `
      <div class="sfield"><b>Save As:</b><span class="sinput">screenshot.png</span></div>
      <div class="sfield"><b>Where:</b><span class="swhere">${line('M4 6h5l2 2h9v10H4z', 14)}Decay<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg></span></div>
      <div class="sloc">
        <em>Favorites</em>
        ${row('Recents', 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18')}
        ${row('Desktop', 'M3 5h18v12H3zM9 21h6')}
        ${row('Documents', 'M6 3h8l4 4v14H6z')}
        ${row('Downloads', 'M12 7v9M8 12l4 4 4-4M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20')}
        ${row('Decay', 'M7 4h10M7 20h10M8.5 4c0 5 7 5 7 8s-7 3-7 8M15.5 4c0 5-7 5-7 8s7 3 7 8', 'dlgDecay')}
      </div>
      <div class="sbtns"><span>Cancel</span><span class="go" id="dlgSave">Save</span></div>`;
    decayRowAt = [dx + 120, dy + 262];
    saveAt = [dx + dw - 62, dy + dh - 33];
    copyAt = [layout.card[0] + 224, layout.card[1] + 201];
    place($('wheel'), sc[0] - 175, sc[1] - 175);
    place($('confirm'), sc[0] - 156, sc[1] - 96);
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
    const k = { dl: [0, .08], sheet: [.09, .14], toRow: [.15, .24], rowClick: [.24, .27], toSave: [.27, .31], saveClick: [.31, .34], sheetClose: [.34, .39], open: [.40, .49], aim: [.46, .57], pick: [.57, .61], close: [.60, .66], confirm: [.67, .77], work: [.76, .85], done: [.87, .94] };
    const rest = [layout.w * .56, layout.h * .72];
    const angle = (90 - scene.pick * 45) * Math.PI / 180;
    const target = [sc[0] + 125 * Math.cos(angle), sc[1] - 125 * Math.sin(angle)];

    // download ring fills while the file comes down
    const dl = part(t, ...k.dl);
    const dlRing = $('dlRing'); if (dlRing) dlRing.style.strokeDashoffset = 56.55 * (1 - dl);
    const dlState = $('dlState'); if (dlState) dlState.textContent = dl >= 1 ? '2.4 MB — done' : (dl * 2.4).toFixed(1) + ' MB of 2.4 MB';

    // the Save As sheet grows out of the toolbar, then folds away once saved
    const sheetIn = part(t, ...k.sheet), sheetOut = part(t, ...k.sheetClose);
    const sheetS = Math.max(0, sheetIn * (1 - sheetOut));
    const dlg = $('saveas');
    dlg.style.opacity = Math.min(1, sheetS * 2.5);
    dlg.style.transform = `scaleY(${.2 + .8 * back(Math.min(1, sheetIn)) * (1 - sheetOut)}) translateY(${(1 - sheetIn) * -14 + sheetOut * -10}px)`;
    dlg.style.visibility = sheetS > 0 ? 'visible' : 'hidden';
    const rowPicked = t >= k.rowClick[0];
    const dlgDecay = $('dlgDecay'); if (dlgDecay) dlgDecay.classList.toggle('on', rowPicked);
    const dlgSave = $('dlgSave'); if (dlgSave) dlgSave.classList.toggle('pressed', t >= k.saveClick[0] && t < k.saveClick[1] + .02);

    // the moment it saves, the timer wheel opens right there, over the page
    const open = part(t, ...k.open), closing = part(t, ...k.close);
    const grow = open <= 0 ? 0 : Math.max(0, back(open)) * (1 - closing);
    const wheel = $('wheel');
    wheel.style.opacity = Math.min(1, open * 3) * (1 - closing);
    wheel.style.transform = `scale(${grow})`;
    wheel.style.visibility = grow > 0 ? 'visible' : 'hidden';
    wheel.querySelectorAll('.slice').forEach((el, i) => el.classList.toggle('on', i === scene.pick && t >= k.pick[0] && t < k.close[0] + .04));
    const gulp = a => Math.abs(Math.sin(a));
    icon($('hub'), 104, t > k.pick[0] && t < k.close[1] ? gulp(t * 260) : 0);
    const sdim = $('sdim');

    // right after the pick, a confirmation where the wheel was: this file will decay automatically
    const confirmIn = part(t, k.confirm[0], k.confirm[0] + .035), confirmOut = part(t, k.confirm[1] - .03, k.confirm[1]);
    const confirmCard = $('confirm');
    show(confirmCard, confirmIn * (1 - confirmOut));
    icon(confirmCard.querySelector('.mface'), 60);
    $('confirmText').innerHTML = `<b>${original.name}</b> will decay automatically after <b>${scene.wheel[scene.pick][0]}</b>.`;
    if (sdim) sdim.style.opacity = Math.min(1, open * 2) * (1 - closing) * (1 - confirmOut) * .5;

    // countdown, then gone
    const work = part(t, ...k.work);
    const done = ease(part(t, ...k.done));
    show($('progress'), part(work, .15, .4) * (1 - part(done, 0, .35)));
    icon($('progress').querySelector('.mface'), 60, gulp(work * 14));
    const left = 1 - part(work, .3, 1), mins = Math.max(1, Math.ceil(left * 24 * 60)), hh = Math.floor(mins / 60), mm = mins % 60;
    $('progName').textContent = original.name + ' · ' + (hh ? hh + 'h ' : '') + mm + 'm left';
    $('barFill').style.width = left * 100 + '%';
    show($('done'), part(done, .35, 1));
    icon($('done').querySelector('.mface'), 60);
    $('doneName').textContent = scene.result;
    $('oldSize').textContent = scene.before; $('newSize').textContent = scene.after;
    // the cursor: Decay row → Save → the 1 day slice, then it bows out
    let at = rest;
    const toRow = ease(part(t, ...k.toRow)), toSave = ease(part(t, ...k.toSave)),
      aim = ease(part(t, ...k.aim));
    if (toRow > 0) at = arc(rest, decayRowAt, toRow, 30);
    if (toSave > 0) at = arc(decayRowAt, saveAt, toSave, 24);
    if (aim > 0) at = arc(saveAt, target, aim, 60);
    place($('cursor'), at[0] - 2, at[1] - 2);
    $('cursor').style.opacity = 1 - part(t, k.pick[1] + .01, k.confirm[0]);
    const press = (a, b) => t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0;
    const ring = Math.max(press(...k.rowClick), press(...k.saveClick), press(...k.pick));
    $('ring').style.opacity = ring > 0 && ring < 1 ? 1 - ring : 0;
    $('ring').style.transform = `scale(${.4 + ring})`;

    const step = t >= k.done[0] ? 4 : t >= k.work[0] ? 3 : t >= k.confirm[0] ? 2 : t >= k.open[0] + .02 ? 1 : 0;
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
