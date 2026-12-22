{
  const { $, $$, reduce } = window.ES;
  /* Draggable stickers */
  const board = $('#s4board');
  $$('.sticker', board).forEach(st => {
    let sx, sy, ox = 0, oy = 0, id = null;
    st.addEventListener('pointerdown', e => {
      id = e.pointerId; st.setPointerCapture(id); st.classList.add('drag');
      sx = e.clientX - ox; sy = e.clientY - oy;
    });
    st.addEventListener('pointermove', e => {
      if (e.pointerId !== id) return;
      ox = e.clientX - sx; oy = e.clientY - sy;
      st.style.translate = `${ox}px ${oy}px`;
    });
    const end = e => { if (e.pointerId !== id) return; id = null; st.classList.remove('drag'); };
    st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
  });
  /* Stickers float for about 4 seconds on arrival, then settle in place */
  if (!reduce) {
    const sts = $$('.sticker', board);
    const t0 = performance.now(), FULL = 3000, END = 4200;
    const loop = now => {
      const t = now - t0;
      if (t >= END) { sts.forEach(s => { s.style.translate = ''; }); return; }
      const fade = Math.min(1, t / 400) * (t < FULL ? 1 : (1 + Math.cos(Math.PI * (t - FULL) / (END - FULL))) / 2);
      sts.forEach((s, i) => { s.style.translate = `0 ${(Math.sin(t / 420 + i) * 8 * fade).toFixed(2)}px`; });
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  /* Hero title: split into letters; letters near the cursor get bolder and lift */
  const h1 = $('#s4h1'), word = $('#s4word'), heroEl = $('#s4hero');
  const split = el => {
    const t = el.textContent; el.textContent = '';
    [...t].forEach(ch => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; el.append(s); });
  };
  $$('.s4-line', h1).forEach(split); split(word);
  let chars = $$('.ch', h1), px = -9999, py = -9999;
  const refresh = () => { chars = $$('.ch', h1); };
  heroEl.addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; });
  heroEl.addEventListener('pointerleave', () => { px = py = -9999; });
  const frame = () => {
    chars.forEach(c => {
      const b = c.getBoundingClientRect();
      const d = Math.hypot(b.left + b.width / 2 - px, b.top + b.height / 2 - py);
      const k = Math.max(0, 1 - d / 220);
      c.style.setProperty('--w', Math.round(600 + k * 200));
      c.style.setProperty('--ly', (-k * 14).toFixed(1) + 'px');
    });
    requestAnimationFrame(frame);
  };
  if (!reduce) requestAnimationFrame(frame);
  /* Green word: a clean swap (fade and slide) to the next word */
  const words = word.dataset.words.split(',');
  let wi = 0, busy = false;
  const next = () => {
    if (busy) return; busy = true;
    wi = (wi + 1) % words.length;
    word.classList.add('out');
    setTimeout(() => {
      word.textContent = words[wi]; split(word); refresh();
      word.setAttribute('aria-label', words[wi]);
      word.classList.remove('out'); word.classList.add('pre');
      void word.offsetWidth;
      word.classList.remove('pre');
      setTimeout(() => { busy = false; }, 450);
    }, 360);
  };
  if (!reduce) setInterval(next, 2800);
  /* Stacking service cards shrink as the next one covers them */
  const cards = $$('.s5-card');
  const onStack = () => {
    if (reduce) return;
    cards.forEach((c, i) => {
      const nx = cards[i + 1]; if (!nx) return;
      const d = nx.getBoundingClientRect().top - c.getBoundingClientRect().top;
      const p = Math.min(1, Math.max(0, 1 - d / c.offsetHeight));
      c.style.transform = `scale(${1 - p * .06})`;
      c.style.filter = `brightness(${1 - p * .12})`;
    });
  };
  addEventListener('scroll', onStack, { passive: true }); onStack();
  /* Statement: words react on hover */
  const stp = $('.s4-state p');
  if (stp) {
    let k = 0;
    const wrap = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(p => {
          if (!p) return;
          if (/^\s+$/.test(p)) { f.append(p); return; }
          const s = document.createElement('span'); s.className = 'w' + (k++ % 2 ? ' c1' : ''); s.textContent = p; f.append(s);
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1) wrap(n);
    });
    wrap(stp);
  }
  /* Badge: spins, speeds up when you scroll, and you can grab and spin it */
  const badge = $('.s4-badge');
  if (badge) {
    let ang = 0, vel = .4, last = scrollY, grab = null;
    addEventListener('scroll', () => { vel += Math.sign(vel || 1) * Math.min(Math.abs(scrollY - last) * .04, 6); last = scrollY; }, { passive: true });
    const angleAt = e => { const r = badge.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
    badge.addEventListener('pointerdown', e => { badge.setPointerCapture(e.pointerId); grab = angleAt(e); vel = 0; });
    badge.addEventListener('pointermove', e => { if (grab === null) return; const a = angleAt(e); let d = a - grab; if (d > 180) d -= 360; if (d < -180) d += 360; ang += d; vel = d; grab = a; });
    const up = () => { grab = null; };
    badge.addEventListener('pointerup', up); badge.addEventListener('pointercancel', up);
    const spin = () => {
      if (grab === null) { ang += vel; vel += ((vel >= 0 ? .4 : -.4) - vel) * .03; }
      badge.style.transform = `rotate(${ang}deg)`;
      requestAnimationFrame(spin);
    };
    requestAnimationFrame(spin);
  }
  /* About / Why tiles and packages: tilt toward the cursor with a soft light */
  if (window.matchMedia('(hover: hover)').matches) {
    $$('.s4-tile, .pk').forEach(c => {
      const b = document.createElement('span'); b.className = 'blob'; c.prepend(b);
      const amt = c.classList.contains('pk') ? 6 : 8;
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.classList.add('tilt');
        c.style.setProperty('--ry', (x - .5) * amt + 'deg'); c.style.setProperty('--rx', (.5 - y) * amt + 'deg');
        c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
      });
      c.addEventListener('pointerleave', () => { c.classList.remove('tilt'); c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
    /* Magnetic buttons */
    $$('.pk .btn, .cta-end .btn, .s4-cta .btn').forEach(btn => {
      btn.classList.add('mag');
      btn.addEventListener('pointermove', e => { const r = btn.getBoundingClientRect(); btn.style.translate = `${(e.clientX - r.left - r.width / 2) * .25}px ${(e.clientY - r.top - r.height / 2) * .35}px`; });
      btn.addEventListener('pointerleave', () => { btn.style.translate = ''; });
    });
  }
  /* Stats: drag them (they spring back) or tap one to count again */
  const row = $('.s4-stats-row');
  if (row) {
    const recount = s => {
      const el = $('strong', s), endV = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now();
      s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop');
      const step = now => { const p = Math.min((now - t0) / 900, 1); el.textContent = Math.round(endV * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    $$('.s4-stat', row).forEach(s => {
      let sx, sy, id = null, moved = false;
      s.addEventListener('pointerdown', e => { id = e.pointerId; s.setPointerCapture(id); sx = e.clientX; sy = e.clientY; moved = false; s.classList.add('drag'); });
      s.addEventListener('pointermove', e => {
        if (e.pointerId !== id) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
        s.style.translate = `${dx}px ${dy}px`; s.style.rotate = dx * .08 + 'deg';
      });
      const end = e => {
        if (e.pointerId !== id) return; id = null; s.classList.remove('drag');
        s.style.translate = ''; s.style.rotate = '';
      };
      s.addEventListener('pointerup', end); s.addEventListener('pointercancel', end);
    });
  }
  /* Transition hero -> statement: hero shrinks into a rounded card as you scroll away,
     then the statement lights up word by word */
  const stSec = $('.s4-state'), stWords = $$('.s4-state p .w'), heroBox = $('#s4hero');
  if (stp) stp.classList.remove('reveal');
  if (stp) stp.classList.add('in');
  const onTrans = () => {
    const vh = innerHeight;
    const hp = Math.min(1, Math.max(0, scrollY / (heroBox.offsetHeight * .9)));
    if (!reduce) {
      heroBox.style.transform = `scale(${1 - hp * .07})`;
      heroBox.style.borderRadius = `0 0 ${hp * 60}px ${hp * 60}px`;
    }
    const r = stSec.getBoundingClientRect();
    const p = reduce ? 1 : Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height * .9)));
    const lit = Math.round(p * stWords.length * 1.15);
    stWords.forEach((w, i) => w.classList.toggle('lit', i < lit));
    if (badge) badge.style.scale = (.6 + Math.min(1, p * 2) * .4).toFixed(3);
  };
  addEventListener('scroll', onTrans, { passive: true }); addEventListener('resize', onTrans); onTrans();
  /* Big services heading: the two lines slide in from opposite sides as you scroll */
  const big = $('#s4big');
  if (big && !reduce) {
    const l1 = $('.l1', big), l2 = $('.l2', big);
    const onBig = () => {
      const r = big.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .75)));
      const e = 1 - Math.pow(1 - p, 3);
      l1.style.transform = `translateX(${(1 - e) * -40}%)`;
      l2.style.transform = `translateX(${(1 - e) * 40}%)`;
      big.style.opacity = Math.min(1, p * 1.6).toFixed(2);
    };
    addEventListener('scroll', onBig, { passive: true }); onBig();
  }
  /* Packages: hover or tap a panel to open it */
  const pks = $$('.s4-pk');
  const openPk = k => pks.forEach(x => x.classList.toggle('open', x === k));
  const prem = pks.find(k => k.classList.contains('p2'));
  const pkRow = $('.s4-pk-row');
  let hoverTimer;
  /* Premium opens first; the others open only when you rest on them, and it goes back to Premium when you leave */
  if (pkRow) pkRow.addEventListener('pointerleave', () => { clearTimeout(hoverTimer); if (prem) openPk(null); });
  pks.forEach(k => {
    k.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; clearTimeout(hoverTimer); hoverTimer = setTimeout(() => openPk(k), 180); });
    k.addEventListener('click', () => openPk(k));
    k.addEventListener('focus', () => openPk(k));
  });
  /* About & why title: words slide in from the sides as you scroll */
  const dt = $('#s4duot');
  if (dt && !reduce) {
    const a1 = $('.l1', dt), a2 = $('.l2', dt), am = $('.amp', dt);
    const onDt = () => {
      const r = dt.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .7)));
      const e = 1 - Math.pow(1 - p, 3);
      a1.style.transform = `translateX(${(1 - e) * -60}%)`;
      a2.style.transform = `translateX(${(1 - e) * 60}%)`;
      am.style.transform = `scale(${.3 + e * .7}) rotate(${(1 - e) * -90}deg)`;
      dt.style.opacity = Math.min(1, p * 1.6).toFixed(2);
    };
    addEventListener('scroll', onDt, { passive: true }); onDt();
  }
}
/* B: About & why switch highlights its card */
{
  const pills = document.getElementById('s4bpills');
  const grid = document.querySelector('.s4-duo-grid');
  if (pills && grid) {
    const set = k => {
      pills.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.k === k));
      grid.classList.toggle('focus', !!k);
      grid.querySelectorAll('.s4-tile').forEach(t => t.classList.toggle('hl', !!k && t.classList.contains(k)));
    };
    pills.querySelectorAll('a').forEach(a => a.addEventListener('pointerenter', () => set(a.dataset.k)));
    grid.querySelectorAll('.s4-tile').forEach(t => t.addEventListener('pointerenter', () => set(t.classList.contains('s4-about') ? 's4-about' : 's4-why')));
    pills.addEventListener('pointerleave', () => set(null));
    grid.addEventListener('pointerleave', () => set(null));
  }
}

/* Version B: horizontal services gallery (scroll moves the cards sideways,
   the middle one grows, the backdrop and big word follow it) */
{
  const sec = document.getElementById('s4h');
  if (sec) {
    const sticky = sec.querySelector('.s4h-sticky');
    const cards = [...sec.querySelectorAll('.s4h-card')];
    const word = document.getElementById('s4hword'), bar = document.getElementById('s4hbar');
    const tint = ['#E9E7F4', '#EDF3E8', '#E6E6E4', '#F7F6F3', '#ECEBF8'];
    let cur = -1, f = 0, target = 0;
    // Phones: the section stays one screen tall and you swipe left/right between services
    const isPhone = () => matchMedia('(max-width: 700px)').matches;
    let idx = 0;
    const go = i => { idx = Math.max(0, Math.min(cards.length - 1, i)); target = idx; bar.style.transform = `scaleX(${idx / (cards.length - 1)})`; };
    const read = () => {
      sec.classList.toggle('swipe', isPhone());
      if (isPhone()) { bar.style.transform = `scaleX(${idx / (cards.length - 1)})`; return; }
      const r = sec.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (sec.offsetHeight - innerHeight)));
      target = p * (cards.length - 1);
      bar.style.transform = `scaleX(${p})`;
    };
    let sx = 0, sy = 0, swiping = false;
    sticky.addEventListener('touchstart', e => { if (!isPhone()) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; swiping = true; }, { passive: true });
    sticky.addEventListener('touchmove', e => {
      if (!swiping || !isPhone()) return;
      const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
      if (Math.abs(dx) > Math.abs(dy)) f = idx - Math.max(-1, Math.min(1, dx / (innerWidth * .8)));
    }, { passive: true });
    sticky.addEventListener('touchend', e => {
      if (!swiping || !isPhone()) return; swiping = false;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(idx + (dx < 0 ? 1 : -1)); else target = idx;
    });
    const draw = () => {
      f += (target - f) * .12;
      const phone = innerWidth <= 700;
      const gap = phone ? innerWidth * .84 : Math.min(innerWidth * .3, 400);
      cards.forEach((c, i) => {
        const d = i - f, ad = Math.abs(d);
        const sc = phone ? Math.max(.78, 1 - ad * .14) : Math.max(.5, 1 - ad * .26);
        const x = phone ? d * gap : Math.sign(d) * (ad < 1 ? ad * gap : gap + (ad - 1) * gap * .5);
        const rot = phone ? Math.max(-18, Math.min(18, -d * 14)) : Math.max(-35, Math.min(35, -d * 22));
        c.style.transform = `translateX(${x}px) scale(${sc}) rotateY(${rot}deg)`;
        c.style.zIndex = 10 - Math.round(ad * 2);
        c.style.filter = `brightness(${1 - Math.min(ad, 2) * .08})`;
        c.style.opacity = ad > 2.8 ? 0 : 1;
      });
      const k = Math.round(f);
      if (k !== cur) {
        cur = k;
        cards.forEach((c, i) => c.classList.toggle('on', i === k));
        
        sticky.style.background = tint[k];
        word.classList.add('swap');
        setTimeout(() => { word.textContent = cards[k].dataset.t; word.classList.remove('swap'); }, 300);
      }
      requestAnimationFrame(draw);
    };
    cards.forEach((c, i) => c.addEventListener('click', e => {
      if (i === cur) return;
      e.preventDefault();
      if (isPhone()) { go(i); return; }
      const top = sec.getBoundingClientRect().top + scrollY + (sec.offsetHeight - innerHeight) * (i / (cards.length - 1));
      scrollTo({ top, behavior: 'smooth' });
    }));
    sec.querySelector('.s4h-track').style.perspective = '1400px';
    addEventListener('scroll', read, { passive: true }); addEventListener('resize', read);
    read(); f = target; requestAnimationFrame(draw);
  }
}

