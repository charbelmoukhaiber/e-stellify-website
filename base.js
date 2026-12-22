/* Shared interactions for all e-stellify samples */
window.ES = (() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  $$('.year').forEach(e => e.textContent = new Date().getFullYear());

  /* Header */
  const hd = $('.hd');
  const burger = $('.burger'), menu = $('.menu');
  burger && burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', open); menu.classList.toggle('open', open); hd && hd.classList.toggle('menu-on', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  /* Page change: the page fades out softly, the next one fades in (see tweaks.css) */
  $$('a[href]').forEach(a => {
    const href = a.getAttribute('href');
    if (!/\.html(\?|#|$)/.test(href) || a.target === '_blank') return;
    a.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || reduce) return;
      const to = new URL(a.href);
      if (to.pathname === location.pathname && to.hash) return;
      e.preventDefault();
      document.body.classList.add('fade-out');
      setTimeout(() => { location.href = href; }, 180);
      setTimeout(() => document.body.classList.remove('fade-out'), 4000);
    });
  });
  addEventListener('pageshow', e => { if (e.persisted) document.body.classList.remove('fade-out'); });

  /* Reveal */
  const ro = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const sibs = [...e.target.parentElement.children].filter(x => x.classList.contains('reveal'));
    e.target.style.transitionDelay = Math.max(0, sibs.indexOf(e.target)) * 80 + 'ms';
    e.target.classList.add('in'); ro.unobserve(e.target);
  }), { threshold: .1 });
  $$('.reveal').forEach(el => ro.observe(el));

  /* Counters */
  const co = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now();
    const tick = now => { const p = Math.min(1, (now - t0) / 1400); el.textContent = Math.round(end * (1 - (1 - p) ** 3)) + suf; if (p < 1) requestAnimationFrame(tick); };
    if (reduce) el.textContent = end + suf; else requestAnimationFrame(tick);
    co.unobserve(el);
  }), { threshold: .4 });
  $$('[data-count]').forEach(el => co.observe(el));

  /* Rotating word */
  $$('.rot').forEach(rot => {
    if (reduce) return;
    const ws = $$('b', rot); let i = 0;
    const fit = () => rot.style.width = ws[i].scrollWidth + 'px';
    fit(); addEventListener('resize', fit); document.fonts && document.fonts.ready.then(fit);
    setInterval(() => {
      const prev = ws[i]; prev.classList.remove('on'); prev.classList.add('out');
      setTimeout(() => { prev.style.transition = 'none'; prev.classList.remove('out'); void prev.offsetWidth; prev.style.transition = ''; }, 850);
      i = (i + 1) % ws.length; ws[i].classList.add('on'); fit();
    }, 2300);
  });

  /* Contact form */
  const form = $('#contactForm');
  if (form) {
    const pk = new URLSearchParams(location.search).get('package');
    if (pk) { $('#message').value = `Hi! I'm interested in the ${pk}. `; $('#package').value = pk; }
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const st = $('.status', form);
      if (form.action.includes('YOUR_FORM_ID')) { st.textContent = 'Preview only: the form will send to contact@e-stellify.com once it is connected.'; return; }
      st.textContent = 'Sending…';
      try {
        const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error();
        form.reset(); st.textContent = "Thank you! We'll be in touch very soon.";
      } catch (err) { st.textContent = 'Something went wrong. Please message us on WhatsApp instead.'; }
    });
  }

  let lastY = scrollY;
  const onScroll = () => {
    if (!hd) return;
    const y = scrollY;
    hd.classList.toggle('scrolled', y > 30);
    const menuOpen = document.body.classList.contains('menu-open') || (hd.querySelector('.burger') || {}).ariaExpanded === 'true';
    if (!menuOpen && Math.abs(y - lastY) > 6) { hd.classList.toggle('away', y > lastY && y > 400); lastY = y; }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  return { $, $$, reduce, fine };
})();
