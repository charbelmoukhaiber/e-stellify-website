/* Inner pages: About / Why us */
{
  const { $, $$, reduce } = window.ES;
  /* Headline letters rise in */
  $$('.split-h').forEach(h => {
    let i = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { f.append(part); return; }
          const wd = document.createElement('span'); wd.className = 'wd';
          [...part].forEach(c => { const s = document.createElement('span'); s.className = 'ch'; s.style.setProperty('--i', i++); s.textContent = c; wd.append(s); });
          f.append(wd);
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(h);
    setTimeout(() => h.classList.add('go'), 180);
  });
  /* Paragraphs light up word by word as you scroll */
  const lits = $$('.lit').map(p => {
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { f.append(part); return; }
          const s = document.createElement('span'); s.className = 'w'; s.textContent = part; f.append(s);
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(p);
    return { p, ws: $$('.w', p) };
  });
  /* About: sticky chapter title follows the paragraph in view */
  const apt = $('#apt'), dots = $$('.ap-dots i'), steps = $$('.ap-step'), port = $('.ap-sticky .photo');
  let cur = 0;
  /* Why: big line slides in, the timeline fills */
  const come = $('#wycome'), line = $('#wyline'), wsteps = $$('.wy-step'), wbox = $('#wysteps');
  const tick = () => {
    const vh = innerHeight;
    lits.forEach(({ p, ws }) => {
      const r = p.getBoundingClientRect();
      const prog = reduce ? 1 : Math.min(1, Math.max(0, (vh * .82 - r.top) / (r.height + vh * .3)));
      const n = Math.round(prog * ws.length * 1.25);
      ws.forEach((w, i) => w.classList.toggle('on', i < n));
    });
    if (steps.length) {
      let k = 0;
      steps.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * .55) k = i; });
      if (k !== cur) {
        cur = k; apt.classList.add('sw');
        setTimeout(() => { apt.textContent = steps[k].dataset.t; apt.classList.remove('sw'); }, 200);
        dots.forEach((d, i) => d.classList.toggle('on', i === k));
        if (port) port.className = port.className.replace(/\bs\d\b/g, '').trim() + ' s' + k;
      }
    }
    if (come && !reduce) {
      const r = come.getBoundingClientRect();
      const e = 1 - Math.pow(1 - Math.min(1, Math.max(0, (vh - r.top) / (vh * (innerWidth <= 700 ? .42 : .8)))), 3);
      $('.l1', come).style.transform = `translateX(${(1 - e) * -45}%)`;
      $('.l2', come).style.transform = `translateX(${(1 - e) * 45}%)`;
    }
    if (wbox && !document.getElementById('wypin')) {
      const r = wbox.getBoundingClientRect();
      const prog = Math.min(1, Math.max(0, (vh * .6 - r.top) / r.height));
      line.style.transform = `scaleY(${prog})`;
      wsteps.forEach(s => s.classList.toggle('on', s.getBoundingClientRect().top < vh * .6));
    }
  };
  addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick); tick();
  /* About: sparkles follow the mouse over the dark band */
  const shine = $('#apshine');
  if (shine && !reduce) {
    const cols = ['#9CBC84', '#fff', '#8F86E0'];
    let last = 0;
    shine.addEventListener('pointermove', e => {
      const now = performance.now(); if (now - last < 28) return; last = now;
      const r = shine.getBoundingClientRect();
      const s = document.createElement('span'); s.className = 'spark'; s.textContent = '✦';
      s.style.left = (e.clientX - r.left) + 'px'; s.style.top = (e.clientY - r.top) + 'px';
      s.style.setProperty('--s', (10 + Math.random() * 22) + 'px');
      s.style.setProperty('--c', cols[Math.floor(Math.random() * cols.length)]);
      s.style.setProperty('--dx', (Math.random() * 80 - 40) + 'px'); s.style.setProperty('--dy', (Math.random() * 60 + 10) + 'px');
      shine.append(s); setTimeout(() => s.remove(), 1100);
    });
  }
  /* About: drag the skill chips */
  $$('.ap-chip').forEach(c => {
    let sx, sy, ox = 0, oy = 0, id = null;
    c.addEventListener('pointerdown', e => { id = e.pointerId; c.setPointerCapture(id); c.classList.add('drag'); sx = e.clientX - ox; sy = e.clientY - oy; });
    c.addEventListener('pointermove', e => { if (e.pointerId !== id) return; ox = e.clientX - sx; oy = e.clientY - sy; c.style.translate = `${ox}px ${oy}px`; });
    const end = e => { if (e.pointerId !== id) return; id = null; c.classList.remove('drag'); };
    c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
  });
  /* Why: tap to flip on touch screens */
  $$('.flip').forEach(f => f.addEventListener('click', () => f.classList.toggle('on')));
  const wide = () => innerWidth > 960;
  /* About: dark band grows into place like the home hero */
  const shineBox = $('#apshine');
  /* Why: pinned How we work */
  const wpin = $('#wypin');
  /* Services: pinned explorer */
  const spin = $('#svpin'), sbox = $('#svbox'), tabs = $$('.sv-tab'), panels = $$('.sv-panel');
  const cols = [['#504898', '#fff'], ['#9CBC84', '#1d2416'], ['#303030', '#fff'], ['#ECEAF6', '#303030'], ['#6A62C4', '#fff']];
  panels.forEach((p, i) => { p.style.setProperty('--pc', cols[i][0]); p.style.setProperty('--pi', cols[i][1]); });
  let scur = -1;
  const showSvc = k => {
    if (k === scur) return;
    panels.forEach((p, i) => { p.classList.toggle('on', i === k); p.classList.toggle('up', i < k); });
    tabs.forEach((t, i) => t.classList.toggle('on', i === k));
    sbox.style.setProperty('--c', cols[k][0]); sbox.style.setProperty('--ink2', cols[k][1]);
    scur = k;
  };
  const pinProg = el => { const r = el.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / (el.offsetHeight - innerHeight))); };
  const onPins = () => {
    const vh = innerHeight;
    if (shineBox && !reduce) {
      const r = shineBox.getBoundingClientRect();
      const inP = Math.min(1, Math.max(0, (vh - r.top) / (vh * .8)));
      const outP = Math.min(1, Math.max(0, -r.top / r.height));
      const s = .86 + (1 - Math.pow(1 - inP, 3)) * .14 - outP * .08;
      shineBox.style.transform = `scale(${s.toFixed(4)})`;
      shineBox.style.borderRadius = `${44 + (1 - inP) * 60 + outP * 40}px`;
    }
    if (wpin && wbox) {
      if (wide()) {
        const p = pinProg(wpin);
        line.style.transform = `scaleY(${Math.min(1, p * 1.15)})`;
        wsteps.forEach((s, i) => s.classList.toggle('on', p >= i / wsteps.length - .02));
      } else {
        const r = wbox.getBoundingClientRect();
        line.style.transform = `scaleY(${Math.min(1, Math.max(0, (vh * .6 - r.top) / r.height))})`;
        wsteps.forEach(s => s.classList.toggle('on', s.getBoundingClientRect().top < vh * .6));
      }
    }
    if (spin && wide()) {
      const p = pinProg(spin) * panels.length;
      const k = Math.min(panels.length - 1, Math.floor(p));
      showSvc(k);
      tabs.forEach((t, i) => t.style.setProperty('--p', i < k ? 1 : i === k ? Math.min(1, p - k) : 0));
    }
  };
  addEventListener('scroll', onPins, { passive: true }); addEventListener('resize', onPins); onPins();
  const goSvc = (i, smooth) => {
    if (!wide()) { panels[i].scrollIntoView({ behavior: smooth ? 'smooth' : 'instant', block: 'start' }); return; }
    const top = spin.getBoundingClientRect().top + scrollY + (spin.offsetHeight - innerHeight) * ((i + .3) / panels.length);
    scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' });
  };
  tabs.forEach((t, i) => t.addEventListener('click', e => { e.preventDefault(); goSvc(i, true); }));
  if (spin && location.hash) {
    const i = panels.findIndex(p => '#' + p.id === location.hash);
    if (i >= 0) setTimeout(() => goSvc(i, false), 60);
  }
  /* Packages (services page): Premium first, hover or tap to open */
  const pks = $$('.s4-pk');
  if (pks.length && !$('#s4hero')) {
    const openPk = k => pks.forEach(x => x.classList.toggle('open', x === k));
    const prem = pks.find(k => k.classList.contains('p2'));
    const row = $('.s4-pk-row'); let tm;
    row.addEventListener('pointerleave', () => { clearTimeout(tm); openPk(null); });
    pks.forEach(k => {
      k.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; clearTimeout(tm); tm = setTimeout(() => openPk(k), 180); });
      k.addEventListener('click', () => openPk(k));
      k.addEventListener('focus', () => openPk(k));
    });
  }
  /* Hero art: tilts toward the mouse, the chips drift with it */
  $$('.ha').forEach(ha => {
    const tilt = $('.ha-tilt', ha), chips = $$('.ha-chip', ha);
    const sec = ha.closest('section') || document.body;
    sec.addEventListener('pointermove', e => {
      const r = ha.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) / innerWidth, y = (e.clientY - r.top - r.height / 2) / innerHeight;
      tilt.style.setProperty('--ry', (x * 30).toFixed(2) + 'deg'); tilt.style.setProperty('--rx', (-y * 30).toFixed(2) + 'deg');
      chips.forEach(c => { const k = +c.dataset.d; c.style.setProperty('--px', (-x * k * 2).toFixed(1) + 'px'); c.style.setProperty('--py', (-y * k * 2).toFixed(1) + 'px'); });
    });
    sec.addEventListener('pointerleave', () => { tilt.style.setProperty('--ry', '0deg'); tilt.style.setProperty('--rx', '0deg'); chips.forEach(c => { c.style.setProperty('--px', '0px'); c.style.setProperty('--py', '0px'); }); });
  });
}
