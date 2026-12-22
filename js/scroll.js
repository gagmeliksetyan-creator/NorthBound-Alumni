/* What scrolling does on Northbound.
   1. The Newton North pennant leaves the wall, stops beside each heading and lands as the first bar of the paths chart.
   2. The phone in "How it works" stays put while its three screens play.
   3. Mouse wheels and trackpads scroll smoothly. Touch screens keep their own scrolling.
   With "Less motion" on, or if a library is missing, the page just sits still and everything is still there. */
window.Scroll = (() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, soft = t => t * t * (3 - 2 * t);
  let calm = () => true;

  /* ---------- smooth wheel ---------- */
  const mouse = matchMedia('(hover: hover) and (pointer: fine)'), live = new Set();
  const halt = () => live.forEach(l => { l.stop(); l.start(); });
  function drop() { live.forEach(l => { l.options.wrapper._lenis = null; l.destroy(); }); live.clear(); }
  /* ready before the first turn of the wheel; if that turn comes first, the browser keeps it */
  function ready(e) {
    if (calm() || !mouse.matches || !window.Lenis || !window.gsap) return;
    const box = e.target.closest?.('.landing, .view:not(#v-chat), .grad, .scroll-y');
    if (!box) return;
    if (!box._lenis) live.add(box._lenis = new Lenis({wrapper: box, content: box.lastElementChild, lerp: .13, prevent: n => !!n.matches?.('textarea, select'), virtualScroll: v => v.event !== e}));
    if (e.type === 'wheel') box._lenis.resize();
  }
  ['pointerover', 'wheel'].forEach(n => addEventListener(n, ready, {capture: true, passive: true}));
  window.gsap?.ticker.add(t => live.forEach(l => l.raf(t * 1000)));
  function glide(box, top) {
    if (box._lenis && !calm()) box._lenis.scrollTo(top, {lerp: .085, force: true});
    else box.scrollTo({top, behavior: calm() ? 'auto' : 'smooth'});
  }

  /* ---------- the landing page ---------- */
  let o = null, on = false, page, how, pin, tl = null, run = null, P = 0;
  const pg = el => { const a = el.getBoundingClientRect(), b = page.getBoundingClientRect(); return {x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height}; };

  /* the phone */
  function step(i) {
    $$('[data-step-show]', how).forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    if (!tl) $$('.ps', how).forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('was', k < i); });
  }
  const MARK = [.86, 1.92, 3.1], END = 3.2;
  function film() {
    const [a, b, c] = $$('.ps', how), push = (from, to, at) => tl.to(from, {xPercent: -28, duration: .24, ease: 'power2.inOut'}, at).fromTo(to, {xPercent: 100}, {xPercent: 0, duration: .24, ease: 'power2.inOut'}, at);
    tl = gsap.timeline({paused: true, defaults: {ease: 'none'}});
    $$('.chip[aria-pressed=true]', a).forEach((el, i) => {
      const at = .14 + i * .16;
      tl.fromTo(el, {backgroundColor: '#ffffff', color: '#17140f', '--e': '#b9540c'}, {backgroundColor: '#2b2721', color: '#ffffff', '--e': '#000000', duration: .05}, at)
        .to(el, {y: 2, duration: .03, yoyo: true, repeat: 1}, at - .02);
    });
    tl.to($('.btn', a), {y: 3, '--e': 'rgba(0,0,0,0)', duration: .05, yoyo: true, repeat: 1}, .88);
    push(a, b, 1);
    tl.from($$('.ps-row', b), {y: 34, opacity: 0, duration: .2, stagger: .1, ease: 'power2.out'}, 1.16);
    push(b, c, 2.02);
    const say = $$('.ps-bub, .ps-call', c), chat = $('.ps-chat', c), over = Math.max(0, chat.scrollHeight - chat.clientHeight);
    say.forEach((el, i) => tl.from(el, {scale: .6, opacity: 0, transformOrigin: el.classList.contains('mine') ? '100% 100%' : '0% 100%', duration: .12, ease: 'back.out(1.6)'}, 2.26 + i * .2));
    if (over) tl.to(chat, {y: -over, duration: .34, ease: 'power1.inOut'}, 2.56);
    tl.set({}, {}, END);
  }
  function measureHow() {
    if (!tl) return run = null;
    const track = pg(pin.parentNode), top = parseFloat(getComputedStyle(pin).top) || 0;
    run = {a: track.y - top, b: track.y + track.h - pin.offsetHeight - top};
  }

  /* the pennant. Its canvas is small and travels with it, so the cloth is always sharp. */
  const NAME = 'Newton North';
  let HX = 74, HY = 190;
  let fly = null, el = null, view = null, sheet = null, stops = [], legs = [], T = 0, where = 'land', px = 0, py = 0, spread = false;
  const ink = [.30, .09, 0, .42];
  const barName = () => o.bars[0];
  function build() {
    el = Object.assign(document.createElement('div'), {className: 'felt flyer'});
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'width:600px;height:680px';
    sheet.append(el);
    fly = FeltWall.make(el, {calm, shade: ink, near: 0, layout: () => [{x: HX, y: HY, L: 260, H: 84, rot: 0}]});
    fly.set([{name: NAME, into: barName(), blend: 0}]);
    el.style.display = 'none';
  }
  function measureFly() {
    const vh = o.root.clientHeight, wall = pg(o.wall.el), chart = pg(o.chart.el), a = o.wall.get(NAME), b = o.chart.get(barName());
    if (!a || !b) return legs = [];
    stops = [{x: wall.x + a.x, y: wall.y + a.y, L: a.L, H: a.H, rot: a.rot}];
    $$('.stop', page).forEach(s => {
      if (!s.offsetWidth) return;
      const r = pg(s), held = s.closest('.play .how-pin');
      const q = {x: r.x, y: r.y, L: r.w, H: r.h, rot: +s.dataset.rot || 0, box: null};
      if (held && run) { const h = pg(held), t = parseFloat(getComputedStyle(held).top) || 0; q.dx = r.x - h.x; q.dy = r.y - h.y; q.y = pg(held.parentNode).y + q.dy; q.box = held; q.top = t + q.dy; q.off = run.b; }
      stops.push(q);
    });
    const full = $('i', o.rows).getBoundingClientRect();
    stops.push({x: chart.x + b.x, y: chart.y + b.y, L: full.width, H: full.height, rot: 0, bar: true});
    legs = [];
    for (let i = 0; i < stops.length - 1; i++) {
      const from = stops[i], to = stops[i + 1], last = legs[i - 1];
      let s1 = to.y - vh * .62, s0 = i ? Math.max(from.box ? from.off : from.y - 110, s1 - vh * .8) : 2;
      if (last) s0 = Math.max(s0, last[1] + 30);
      s1 = Math.max(s1, s0 + 170);
      legs.push([s0, s1]);
    }
    const small = o.root.clientWidth < 700;
    [HX, HY] = small ? [54, 110] : [74, 190];
    el.style.width = Math.ceil(HX + Math.max(full.width * 1.02, stops[0].L * 1.35) + (small ? 44 : 70)) + 'px';
    el.style.height = small ? '410px' : '680px';
  }
  const goal = y => { for (let i = 0; i < legs.length; i++) { if (y < legs[i][0]) return i; if (y < legs[i][1]) return i + (y - legs[i][0]) / (legs[i][1] - legs[i][0]); } return legs.length; };
  const onScreen = (q, y) => q.box ? Math.max(q.y - y, Math.min(q.top, q.top + q.off - y)) : q.y - y;
  function put(box, x, y) {
    if (el.parentNode !== box) box.append(el);
    el.style.transform = `translate3d(${(x - HX).toFixed(2)}px,${(y - HY).toFixed(2)}px,0)`;
  }
  function owner(next) {
    if (next === where) return;
    const from = {land: o.wall, air: fly, chart: o.chart}, name = {land: NAME, air: NAME, chart: barName()};
    if (next === 'air') el.style.display = '';
    const cloth = from[where].take(name[where]);
    from[where].hide(name[where], true, where !== 'land');
    from[next].give(name[next], cloth);
    if (next !== 'air') el.style.display = 'none';
    where = next;
  }
  function place(y, dt) {
    const n = legs.length, want = goal(y);
    T += (want - T) * (1 - Math.exp(-dt / 120));
    if (Math.abs(want - T) < .002) T = want;
    const k = Math.min(n, Math.floor(T)), e = T - k, a = stops[k], b = stops[k + 1];
    if (T >= n) { if (where !== 'chart') { if (where === 'land') { owner('air'); } fly.pose(NAME, {L: a.L, H: a.H, rot: 0, roll: 0, blend: 1, high: 0}, 1); owner('chart'); o.chart.gust(.5); } return; }
    if (T <= 0) { if (where !== 'land') { fly.pose(NAME, {L: a.L, H: a.H, rot: a.rot, roll: 0, blend: 0, high: 0}, 1); owner('land'); } return; }
    if (where !== 'air') { const s = where === 'land' ? stops[0] : stops[n]; fly.pose(NAME, {L: s.L, H: s.H, rot: s.rot, roll: 0, blend: where === 'land' ? 0 : 1}, 1); px = s.x; py = onScreen(s, y); owner('air'); }
    const p = fly.get(NAME);
    if (!e) {
      p.bare = false;
      fly.pose(NAME, {L: a.L, H: a.H, rot: a.rot, roll: 0, blend: 0, high: 0, firm: 1, curl: 15});
      if (a.box) put(a.box, a.dx, a.dy); else put(sheet, a.x, a.y);
      px = a.x; py = onScreen(a, y);
      return;
    }
    const E = soft(e), S = Math.sin(Math.PI * e), right = b.x > a.x, narrow = o.root.clientWidth < 700;
    const big = 1 + S * (narrow ? .16 : .32), ay = Math.max(onScreen(a, y), -a.H - 60), by = Math.min(onScreen(b, y), o.root.clientHeight + 40);
    const x = mix(a.x, b.x, E) + S * (narrow ? b.bar ? 24 : -46 : 60), yy = mix(ay, by, E) - S * 20;
    p.bare = true;
    fly.pose(NAME, {
      L: (b.bar ? mix(a.L, b.L, Math.pow(E, 2.6)) : mix(a.L, b.L, E)) * (b.bar ? mix(big, 1, E) : big), H: mix(a.H, b.H, E) * big,
      rot: mix(a.rot, b.rot, E) + S * (right ? .36 : b.bar ? -.2 : -.3),
      roll: soft(clamp((e - .16) / .62)) * Math.PI * 2 * (right ? 1 : -1), high: 4 + S * 130,
      firm: b.bar ? mix(1, 3.4, E) : 1, curl: b.bar ? mix(15, 4, E) : 15, blend: b.bar ? soft(clamp((e - .5) / .35)) : 0
    }, b.bar ? 1 : .88);
    fly.drag(NAME, clamp(x - px, -44, 44), clamp(yy - py, -44, 44), b.bar ? .42 * (1 - E) : .42);
    const out = k === 0 ? E : 1;
    ink[0] = mix(.30, 0, out); ink[1] = mix(.09, 0, out); ink[3] = mix(.42, .30, out);
    put(view, x, yy);
    px = x; py = yy;
  }
  /* the other bars run out from the left once the chart is in sight */
  function bars(y) {
    if (spread || !legs.length || y < stops[stops.length - 1].y - o.root.clientHeight * .86) return;
    spread = true;
    const w = $$('i', o.rows).map(i => i.getBoundingClientRect().width);
    o.bars.slice(1).forEach((n, i) => {
      const g = {k: .06};
      gsap.to(g, {k: 1, duration: .9, delay: .05 + i * .08, ease: 'back.out(1.4)', onStart: () => o.chart.hide(n, false), onUpdate: () => o.chart.pose(n, {L: w[i + 1] * g.k}, 1)});
    });
  }

  const fits = () => o.root.clientHeight >= (o.root.clientWidth < 860 ? 600 : 540);
  function wipe() {
    if (!tl) return;
    tl.kill();
    gsap.set($$('.ps, .ps *', how), {clearProps: 'transform,opacity,backgroundColor,color,--e'});
    tl = run = null;
  }
  let size = '';
  function measure() {
    if (!on || !o.root.clientWidth) return;
    const now = o.root.clientWidth + 'x' + o.root.clientHeight;
    if (now !== size) {
      size = now;
      wipe();
      how.classList.toggle('play', fits());
      if (fits()) { film(); P = -1; } else step(0);
    }
    measureHow();
    if (!fly) return;
    measureFly();
    if (where !== 'land') o.wall.hide(NAME, true, false);
  }
  function tick(time, ms) {
    if (!on || !o.root.classList.contains('on')) return;
    const y = o.root.scrollTop, dt = Math.min(ms, 60);
    if (run) {
      const p = clamp((y - run.a) / (run.b - run.a));
      if (p !== P) { P += (p - P) * (1 - Math.exp(-dt / 90)); if (Math.abs(p - P) < .0008) P = p; const s = P * END; tl.time(s); step(s < 1.1 ? 0 : s < 2.12 ? 1 : 2); }
    }
    if (fly && legs.length) { place(y, dt); bars(y); }
  }
  function begin() {
    on = true;
    size = '';
    if (!o.wall.flat && !o.chart.flat) {
      if (!fly) build();
      if (fly.flat) { fly = null; el.remove(); }
    }
    measure();
    if (fly) {
      where = 'land';  el.style.display = 'none'; spread = false;
      o.wall.hide(NAME, false);
      o.bars.forEach(n => o.chart.hide(n, true));
      T = goal(o.root.scrollTop);
    }
  }
  function end() {
    on = false;
    drop();
    how.classList.remove('play');
    wipe();
    if (fly) { el.style.display = 'none'; o.wall.hide(NAME, false); o.bars.forEach(n => o.chart.hide(n, false)); where = 'land'; }
    step(0);
  }
  /* call when the landing page comes on screen or "Less motion" changes */
  function sync() {
    if (!o) return;
    if (calm()) drop();
    const want = !calm() && !!window.gsap && o.root.classList.contains('on') && o.root.clientWidth > 0;
    if (want && !on) begin(); else if (!want && on && calm()) end(); else if (want) measure();
  }
  function setup(opt) {
    o = opt; calm = opt.calm; page = opt.page; how = $('#lp-how'); pin = $('.how-pin', how);
    view = $('#fly-view'); sheet = $('#fly-page');
    step(0);
    $('#hsteps').addEventListener('click', e => {
      const b = e.target.closest('[data-step-show]');
      if (!b) return;
      const i = +b.dataset.stepShow;
      if (run) glide(o.root, run.a + (run.b - run.a) * MARK[i] / END); else step(i);
    });
    let late = 0;
    new ResizeObserver(() => { clearTimeout(late); late = setTimeout(measure, 120); }).observe(page);
    addEventListener('resize', measure);
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', sync);
    window.gsap?.ticker.add(tick);
  }
  return {setup, sync, halt, glide};
})();
