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
/* Inner pages (phone): one larger phrase around the circle, spaced to close the ring evenly */
addEventListener('DOMContentLoaded', () => {
  if (innerWidth > 700) return;
  const tp = document.querySelector('.ph .ha-ring textPath'); if (!tp) return;
  tp.textContent = 'e-stellify · brands that shine · ';
  const t = tp.parentElement, n = tp.textContent.length;
  document.fonts.ready.then(() => {
    t.style.letterSpacing = '0px';
    const w = t.getComputedTextLength();
    if (w) t.style.letterSpacing = Math.max(0, (2 * Math.PI * 128 - w) / n - .15).toFixed(2) + 'px';
  });
});
