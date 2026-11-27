
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const slides = $$('.slide'), segs = $$('.seg'), stage = $('#stage'), sweep = $('.sweep'), body = document.body;
  let cur = -1, lockUntil = 0, ready = false, mobile = false, seen = new Set();
  const scale = () => { mobile = innerWidth < 1000 || innerWidth / innerHeight < 1.15; body.classList.toggle('mobile', mobile);
    stage.style.setProperty('--k', mobile ? 1 : Math.min(innerWidth / 1920, innerHeight / 1080)); };
  const fit = s => { const box = s.querySelector('.wrap,.ibox'); if (!box) return;
    if (mobile) { s.style.removeProperty('--fs'); return; }
    let fs = +(s.dataset.fs || 21); s.style.setProperty('--fs', fs + 'px');
    while (fs > 11 && box.scrollHeight > box.clientHeight + 1) { fs -= .5; s.style.setProperty('--fs', fs + 'px'); } };
  const fitAll = () => slides.forEach(fit);
  addEventListener('resize', () => { scale(); fitAll(); });
  const reveal = s => { const r = s.querySelectorAll('.reveal');
    r.forEach((el, i) => el.style.transitionDelay = (350 + i * 130) + 'ms');
    requestAnimationFrame(() => requestAnimationFrame(() => r.forEach(el => el.classList.add('in')))); };
  const hide = s => setTimeout(() => s.querySelectorAll('.reveal').forEach(el => { el.classList.remove('in'); el.style.transitionDelay = '0ms'; }), 1300);
  const go = i => {
    if (!ready || i < 0 || i >= slides.length || i === cur || performance.now() < lockUntil) return;
    lockUntil = performance.now() + 1300;
    const dir = i > cur ? 1 : -1, n = slides[i], p = slides[cur];
    if (p) { p.classList.remove('active'); p.classList.add(dir > 0 ? 'out-l' : 'out-r'); hide(p); setTimeout(() => p.classList.remove('out-l', 'out-r'), 1400); }
    n.classList.remove('out-l', 'out-r'); n.classList.add(dir > 0 ? 'pre-r' : 'pre-l'); void n.offsetWidth;
    n.classList.remove('pre-r', 'pre-l'); n.classList.add('active');
    body.classList.toggle('dark', n.dataset.theme === 'dark');
    sweep.classList.remove('go'); void sweep.offsetWidth; sweep.classList.add('go');
    cur = i; seen.add(i); reveal(n); n.querySelectorAll('.wrap,.ibox').forEach(w => w.scrollTop = 0);
    segs.forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('seen', k !== i && seen.has(k)); });
    $('#count').textContent = String(i + 1).padStart(2, '0') + ' / ' + slides.length;
  };
  addEventListener('wheel', e => { if (mobile) return; e.preventDefault();
    const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX; if (Math.abs(d) > 8) go(cur + (d > 0 ? 1 : -1)); }, { passive: false });
  addEventListener('keydown', e => {
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(cur + 1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); go(cur - 1); }
    else if (e.key === 'Home') go(0); else if (e.key === 'End') go(slides.length - 1); });
  let tx = 0, ty = 0;
  addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (mobile) { if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(cur + (dx < 0 ? 1 : -1)); }
    else { const d = Math.abs(dx) > Math.abs(dy) ? dx : dy; if (Math.abs(d) > 50) go(cur + (d < 0 ? 1 : -1)); } }, { passive: true });
  $('#prev').onclick = () => go(cur - 1); $('#next').onclick = () => go(cur + 1);
  segs.forEach((s, i) => s.onclick = () => go(i));
  $$('[data-next]').forEach(b => b.onclick = () => go(cur + 1));
  addEventListener('mousemove', e => { if (mobile) return; const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    $$('.orb').forEach((o, i) => o.style.transform = `translate(${x * (i + 1) * -30}px,${y * (i + 1) * -30}px)`); });
  const start = () => { if (ready) return; scale(); fitAll(); body.classList.add('ready'); ready = true; go(0); };
  scale();
  Promise.race([Promise.all([document.fonts.ready, ...$$('img').map(im => im.decode ? im.decode().catch(() => 0) : 0)]), new Promise(r => setTimeout(r, 2500))])
    .then(() => { start(); setTimeout(fitAll, 400); });
})();
