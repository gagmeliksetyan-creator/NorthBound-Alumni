/* The ad. On a first visit it plays over the landing page. It ends on plain orange, and the page underneath is
   the same orange, so the ad turns into the page: the headline rises with the song and the pennants swing in.
   After that it waits behind "Watch the ad". If the video is blocked or missing, the page just opens. */
window.Ad = (() => {
  const $ = id => document.getElementById(id), root = document.documentElement;
  const d = $('ad'), v = d.querySelector('video'), sound = $('ad-sound'), skip = $('ad-skip');
  const SEEN = 'northbound-ad', DEMO = 'same-halls-demo-1';
  const CUT = 21.4; /* seconds. The words rise at 21.45, 21.72 and 21.95, on the beat */
  /* for windows that aren't the film's shape: the color around it, and the close-ups that fill the window (1) */
  const AROUND = [[0, '#27221f', 1], [1.32, '#f47b20', 0], [5.36, '#f47b20', 1], [5.97, '#d9d7d5', 0], [12.2, '#d9d7d5', 1], [12.6, '#171310', 1], [13.05, '#171310', 0], [15.1, '#171310', 1], [15.58, '#d9d7d5', 0], [20.95, '#f47b20', 1]];
  const FACES = {
    quiet: ['Turn on the song', 'M160,32.25V223.69a8.29,8.29,0,0,1-3.91,7.18,8,8,0,0,1-9-.56l-65.57-51A4,4,0,0,1,80,176.16V79.84a4,4,0,0,1,1.55-3.15l65.57-51a8,8,0,0,1,10,.16A8.27,8.27,0,0,1,160,32.25ZM60,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H60a4,4,0,0,0,4-4V84A4,4,0,0,0,60,80Zm126.77,20.84a8,8,0,0,0-.72,11.3,24,24,0,0,1,0,31.72,8,8,0,1,0,12,10.58,40,40,0,0,0,0-52.88A8,8,0,0,0,186.74,100.84Zm40.89-26.17a8,8,0,1,0-11.92,10.66,64,64,0,0,1,0,85.34,8,8,0,1,0,11.92,10.66,80,80,0,0,0,0-106.66Z'],
    loud: ['Mute', 'M213.92,210.62a8,8,0,1,1-11.84,10.76L160,175.09v48.6a8.29,8.29,0,0,1-3.91,7.18,8,8,0,0,1-9-.56l-65.55-51A4,4,0,0,1,80,176.18V87.09L42.08,45.38A8,8,0,1,1,53.92,34.62Zm-27.21-55.46a8,8,0,0,0,11.29-.7,40,40,0,0,0,0-52.88,8,8,0,1,0-12,10.57,24,24,0,0,1,0,31.72A8,8,0,0,0,186.71,155.16Zm40.92-80.49a8,8,0,1,0-11.92,10.66,64,64,0,0,1,0,85.34,8,8,0,1,0,11.92,10.66,80,80,0,0,0,0-106.66ZM153,119.87a4,4,0,0,0,7-2.7V32.25a8.27,8.27,0,0,0-2.88-6.4,8,8,0,0,0-10-.16L103.83,59.33a4,4,0,0,0-.5,5.85ZM60,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H60a4,4,0,0,0,4-4V84A4,4,0,0,0,60,80Z'],
    still: ['Play the ad', 'M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z']
  };
  let on = false, ready = false, mode = 'quiet', heard = false, raf = 0, fade = 0, film = '', page = {}, from = null;
  const calm = () => root.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;

  function face(m) {
    mode = m;
    sound.innerHTML = `<svg class="ic" viewBox="0 0 256 256" aria-hidden="true"><path d="${FACES[m][1]}"/></svg>${FACES[m][0]}`;
    if (m === 'still') { v.poster = film + '-still.jpg'; around([0, '#f47b20', 0]); }
  }
  function around([, color, fill]) {
    const k = innerWidth / innerHeight * (film.endsWith('tall') ? 16 / 9 : 9 / 16);
    d.style.backgroundColor = color;
    v.style.transform = fill ? `scale(${Math.min(1.4, Math.max(k, 1 / k)).toFixed(3)})` : 'none';
  }

  /* ---------- playing ---------- */
  function open(asked) {
    clearInterval(fade);
    d.classList.remove('tail', 'out');
    film = 'media/ad-' + (innerWidth < innerHeight ? 'tall' : 'wide');
    /* not showModal: Chrome can go on ignoring taps on buttons that move after a modal closes */
    if (!d.open) { from = document.activeElement; d.show(); }
    d.focus();
    on = true;
    ready = heard = false;
    v.volume = 1;
    v.poster = film + '.jpg';
    /* phones get a copy half the size. On a phone screen the two look the same */
    v.src = film + (film.endsWith('tall') && innerWidth < 600 ? '-720' : '') + '.mp4';
    around(AROUND[0]);
    root.classList.add('ad-on');
    if (!asked && (calm() || navigator.connection?.saveData)) return face('still');
    face('quiet');
    if (!document.hidden) start(true);
  }
  /* with the song if the browser allows it. Most only allow sound after a tap, so then it starts silent */
  async function start(loud) {
    v.muted = !loud;
    try {
      await v.play();
      if (loud) heard = true;
      face(loud ? 'loud' : 'quiet');
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(watch);
    } catch (e) {
      if (e.name === 'AbortError' || !d.open) return;
      loud ? start(false) : face('still');
    }
  }
  function watch() {
    if (!d.open) return;
    const t = v.currentTime;
    around(AROUND.findLast(a => t >= a[0]));
    /* clear the wall a moment early, so its pennants are gone when the page shows */
    if (!ready && t >= CUT - .35) { ready = true; root.classList.remove('ad-on'); page.wall?.replay(.95); }
    if (t >= CUT) return end('cut');
    raf = requestAnimationFrame(watch);
  }
  function press() {
    if (mode === 'loud') { v.muted = true; return face('quiet'); }
    if (!heard) v.currentTime = 0;
    start(true);
  }

  /* ---------- the end ---------- */
  function end(how) {
    if (!on) return;
    on = false;
    root.classList.remove('ad-on');
    cancelAnimationFrame(raf);
    if (how !== 'broken') try { localStorage.setItem(SEEN, '1'); } catch (e) {}
    const soft = how === 'skip' && d.open && !calm(), music = how === 'cut' && !v.muted;
    d.classList.toggle('out', soft);
    d.classList.toggle('tail', music);
    if (d.open) d.close();
    if (from?.isConnected && from !== document.body) from.focus({preventScroll: true}); else document.activeElement?.blur();
    if (soft) {
      hush(240);
      d.animate([{opacity: 1}, {opacity: 0}], {duration: 240, easing: 'ease-out'}).onfinish = () => d.classList.remove('out');
      rise([0, .07, .14], .16, .16);
    } else {
      if (!music) stop();
      if (how === 'cut') rise([.05, .32, .55], .72, ready ? 0 : .6);
    }
  }
  function stop() {
    clearInterval(fade);
    d.classList.remove('tail');
    v.pause();
    v.removeAttribute('src');
    v.load();
  }
  function hush(ms) {
    const from = v.volume, t0 = performance.now();
    clearInterval(fade);
    fade = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      v.volume = from * (1 - k);
      if (k === 1) stop();
    }, 20);
  }
  /* the page's own headline does the ad's last line, one word at a time. Times in seconds */
  function rise(words, rest, wall) {
    const land = $('s-welcome'), h = $('w-h');
    if (calm() || !land.classList.contains('on')) return;
    land.scrollTop = 0;
    const text = h.textContent;
    h.innerHTML = text.split(' ').map(w => `<span class="rise"><span>${w}</span></span>`).join(' ');
    h.querySelectorAll('.rise > span').forEach((s, i) => s.animate([{transform: 'translateY(110%)'}, {transform: 'none'}], {duration: 360, delay: words[i] * 1000, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards'}));
    land.querySelectorAll('.gnav-in > *, .hero-foot > *').forEach((s, i) => s.animate([{opacity: 0, transform: 'translateY(12px)'}, {opacity: 1, transform: 'none'}], {duration: 420, delay: rest * 1000 + i * 45, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards'}));
    if (wall) page.wall?.replay(wall);
    setTimeout(() => { h.textContent = text; }, 1400);
  }

  /* ---------- buttons, keys and tabs ---------- */
  sound.addEventListener('click', press);
  v.addEventListener('click', () => { if (mode !== 'loud') press(); });
  skip.addEventListener('click', () => end('skip'));
  d.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end('skip'); }
    /* Tab stays on the two buttons */
    if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === sound ? skip : sound).focus(); }
  });
  v.addEventListener('error', () => { if (v.hasAttribute('src')) end('broken'); });
  v.addEventListener('ended', () => { on ? end('cut') : stop(); });
  document.addEventListener('visibilitychange', () => {
    if (d.classList.contains('tail')) { if (document.hidden) stop(); return; }
    if (!d.open || mode === 'still') return;
    document.hidden ? v.pause() : start(mode === 'loud' || !v.currentTime);
  });
  /* the song plays out over the page, unless you tap something */
  for (const k of ['click', 'keydown']) addEventListener(k, () => { if (d.classList.contains('tail')) hush(500); }, true);
  document.addEventListener('click', e => { if (e.target.closest('[data-ad]')) open(true); });

  /* first visit, and on the way to the landing page */
  function first() {
    const h = location.hash.slice(1);
    if (h && h !== 'welcome') return false;
    try {
      if (localStorage.getItem(SEEN)) return false;
      const s = JSON.parse(localStorage.getItem(DEMO) || 'null');
      return !s || !s.signed && (!s.route || s.route === 'welcome');
    } catch (e) { return true; }
  }
  try { if (first()) open(); } catch (e) { on = false; root.classList.remove('ad-on'); }
  return {ready(p) { page = p; }, forget() { try { localStorage.removeItem(SEEN); } catch (e) {} }};
})();
