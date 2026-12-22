addEventListener("DOMContentLoaded",function(){if(matchMedia("(hover: none)").matches){document.querySelectorAll(".flip *").forEach(function(e){if(e.children.length===0&&e.textContent.trim()==="Hover to read")e.textContent="Tap to read"})}});
/* services gallery (laptop): scale and place the cards in the space between the title and the progress bar */
(function(){function fit(){var t=document.getElementById('s4htrack');if(!t)return;var sec=t.closest('.s4h');if(innerWidth<=700||(sec&&sec.classList.contains('swipe'))){t.style.transform='';return}
var st=t.parentElement,h2=st.querySelector('.s4h-top h2'),foot=st.querySelector('.s4h-foot');if(!h2||!foot)return;
t.style.transform='';var sr=st.getBoundingClientRect(),top=h2.getBoundingClientRect().bottom-sr.top+22,bot=foot.getBoundingClientRect().top-sr.top-18;
var H=t.offsetHeight,s=Math.min(1.25,(bot-top)/H),c=(top+bot)/2,nat=t.offsetTop+H/2;t.style.transform='translateY('+(c-nat).toFixed(1)+'px) scale('+s.toFixed(3)+')'}
addEventListener('load',fit);addEventListener('resize',fit);if(document.fonts)document.fonts.ready.then(fit)})();
/* Services (phone): "Read more" under each shortened description */
addEventListener('DOMContentLoaded', () => document.querySelectorAll('.sv-panel .sv-long').forEach(p => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'sv-more'; b.textContent = 'Read more';
  b.addEventListener('click', () => { const o = p.parentElement.classList.toggle('open'); b.textContent = o ? 'Show less' : 'Read more'; });
  p.after(b);
}));
/* Circling words: space the letters so the phrase closes its ring exactly, never overlapping */
addEventListener('DOMContentLoaded', () => {
  const inner = document.querySelector('.ph .ha-ring textPath');
  if (inner) inner.textContent = 'e-stellify · brands that shine · ';
  const fit = (tp, r) => {
    const t = tp.parentElement;
    t.style.letterSpacing = '0px';
    const w = t.getComputedTextLength();
    if (w) t.style.letterSpacing = ((2 * Math.PI * r - w) / tp.textContent.length * .985).toFixed(3) + 'px';
  };
  const all = () => {
    if (inner) fit(inner, 128);
    const badge = document.querySelector('.s4-badge textPath');
    if (badge) fit(badge, 38);
  };
  document.fonts.ready.then(all); addEventListener('load', all);
});
/* Always show the newest version: if the browser kept an older copy of this page, load the new one, once */
addEventListener('load', () => {
  const ver = t => (t.match(/tweaks\.js\?v=(\d+)/) || [])[1];
  const mine = ver(document.documentElement.outerHTML);
  if (!mine || !/^https?:/.test(location.protocol)) return;
  /* Refresh the saved copies of the other pages too, once per version, so every link opens the new one */
  try {
    if (sessionStorage.getItem('pages') !== mine) {
      sessionStorage.setItem('pages', mine);
      const here = location.pathname.split('/').pop();
      ['index.html', 'about.html', 'why-us.html', 'services.html', 'contact.html'].filter(n => n !== here)
        .forEach(n => fetch(n, { cache: 'no-cache' }).catch(() => {}));
    }
  } catch (e) {}
  fetch(location.pathname, { cache: 'no-cache' }).then(r => (r.ok ? r.text() : '')).then(t => {
    const live = ver(t);
    if (!live || +live <= +mine || scrollY > 200) return;
    try {
      if (sessionStorage.getItem('fresh' + location.pathname) === live) return;
      sessionStorage.setItem('fresh' + location.pathname, live);
    } catch (e) { return; }
    location.reload();
  }).catch(() => {});
});
/* Contact: a visitor who came from a package button writes about that package */
addEventListener('DOMContentLoaded', () => {
  const pk = new URLSearchParams(location.search).get('package');
  if (!/^(Basic|Premium|Custom) Package$/.test(pk || '')) return;
  const msg = `Hi e-stellify! I'm interested in the ${pk}.`;
  document.querySelectorAll('a[href^="https://wa.me/"][href*="text="]').forEach(a => { a.href = a.href.split('?')[0] + '?text=' + encodeURIComponent(msg); });
  document.querySelectorAll('.ct-mail').forEach(a => { a.href += `?subject=${encodeURIComponent(pk)}&body=${encodeURIComponent(msg)}`; });
});
