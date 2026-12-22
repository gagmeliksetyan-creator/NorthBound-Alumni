/* The pennant wall.
   Felt pennants, one for each place a Tiger went, simulated as cloth and drawn with WebGL.
   FeltWall.make(stage, options) hangs a wall inside an element.
   FeltWall.still(name) returns a flat picture of one pennant, for lists and cards. */
window.FeltWall = (() => {
  'use strict';

  /* what the pennant says, then felt, letters, header strip, length (0 fits the word), and tiger stripes at the tip */
  const P = {
    'Newton North': ['NEWTON NORTH', '#17140f', '#f47b20', '#f3efe7', 3.2, true],
    'Boston College': ['BOSTON COLLEGE', '#7d1a2a', '#eccb80', '#eccb80'],
    'Northeastern University': ['NORTHEASTERN', '#c1212c', '#f6f3ed', '#17140f'],
    'University of Michigan': ['MICHIGAN', '#0c2a52', '#ffcb1f', '#ffcb1f'],
    'Brown University': ['BROWN', '#4a2f22', '#f6f3ed', '#c1212c'],
    'Tufts University': ['TUFTS', '#3f83cc', '#f6f3ed', '#4d3b2f'],
    'MIT': ['MIT', '#b4b8bd', '#86192d', '#86192d'],
    'Boston University': ['BOSTON U.', '#bd1a22', '#f6f3ed', '#f6f3ed'],
    'UMass Amherst': ['UMASS', '#7b1f2c', '#f6f3ed', '#17140f'],
    'UMass Boston': ['UMASS BOSTON', '#1b5fa6', '#f6f3ed', '#f6f3ed'],
    'UMass Lowell': ['UMASS LOWELL', '#1762a8', '#f6f3ed', '#c1212c'],
    'Howard University': ['HOWARD', '#12315f', '#f6f3ed', '#c1212c'],
    'Berklee College of Music': ['BERKLEE', '#f3efe7', '#c1212c', '#17140f'],
    'Babson College': ['BABSON', '#0d5b3a', '#f6f3ed', '#f6f3ed'],
    'Wellesley College': ['WELLESLEY', '#1c4f9c', '#f6f3ed', '#f6f3ed'],
    'Bowdoin College': ['BOWDOIN', '#1d1b19', '#f6f3ed', '#f6f3ed'],
    'New York University': ['NYU', '#55208a', '#f6f3ed', '#f6f3ed'],
    'Georgia Tech': ['GEORGIA TECH', '#c2ab68', '#12284a', '#12284a'],
    'Emerson College': ['EMERSON', '#46297a', '#e9c65a', '#e9c65a'],
    'Wesleyan University': ['WESLEYAN', '#b3202c', '#17140f', '#17140f'],
    'Bunker Hill Community College': ['BUNKER HILL', '#1c3b73', '#f6f3ed', '#e2a92e'],
    'Harvard University': ['HARVARD', '#8f1a2b', '#f6f3ed', '#f6f3ed'],
    'Bentley University': ['BENTLEY', '#1b4c8c', '#f6f3ed', '#e2a92e'],
    'Worcester Polytechnic Institute': ['WPI', '#9c1f2d', '#dfe0e1', '#17140f'],
    'University of Vermont': ['VERMONT', '#154a34', '#e9c65a', '#e9c65a'],
    'Syracuse University': ['SYRACUSE', '#13284f', '#f37a24', '#f37a24'],
    'College of the Holy Cross': ['HOLY CROSS', '#5d2f86', '#f6f3ed', '#f6f3ed'],
    'Cornell University': ['CORNELL', '#ab1b24', '#f6f3ed', '#f6f3ed'],
    'Duke University': ['DUKE', '#173d8c', '#f6f3ed', '#f6f3ed'],
    'University of Pennsylvania': ['PENN', '#8c1a2e', '#f6f3ed', '#14305f'],
    'Union apprenticeship': ['UNION', '#f3efe7', '#1c4f9c', '#c1212c'],
    'Army ROTC': ['ARMY ROTC', '#434b35', '#e3c662', '#17140f'],
    'Gap year': ['GAP YEAR', '#f3efe7', '#17140f', '#0d5b3a']
  };
  const DARK = ['#1c3b73', '#0d5b3a', '#7b1f2c', '#1d1b19', '#46297a'];
  const words = s => { let out = ''; for (const w of s.replace(/ (in|at|of) .*/i, '').split(' ')) { if (out && (out + ' ' + w).length > 16) break; out += (out ? ' ' : '') + w; } return out.toUpperCase().slice(0, 18); };
  const spec = name => {
    if (P[name]) return P[name];
    /* 'bar:Working:14' is a plain orange pennant, 14 times as long as it is tall */
    if (name.startsWith('bar:')) return ['', '#f47b20', '#17140f', '#cf5f0e', +name.split(':')[2]];
    const yr = name.match(/^Class of \d\d(\d\d)$/);
    if (yr) return ['CLASS OF ’' + yr[1], '#f3efe7', '#17140f', '#17140f'];
    /* jobs get plain gray felt. School colors are for schools. */
    if (!/College|University|Institute|School|Tech/.test(name)) return [words(name), '#d3d0ca', '#17140f', '#17140f'];
    let h = 0;
    for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const word = name.replace(/\b(University|College|Institute|State|of|the|and|at)\b/gi, ' ').replace(/\s+/g, ' ').trim() || name;
    return [words(word), DARK[h % DARK.length], '#f6f3ed', '#f6f3ed'];
  };
  const TIP = .07, TH = 300;
  const ratio = name => spec(name)[4] || Math.max(2.15, Math.min(3.15, 1.75 + spec(name)[0].length * .105));
  const taper = u => 1 - u * (1 - TIP);

  /* ---------- felt ---------- */
  const seeded = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6d2b79f5 | 0) >>> 0) / 4294967296;
  let fuzz = null;
  function fibres() {
    if (fuzz) return fuzz;
    fuzz = document.createElement('canvas');
    fuzz.width = 1024; fuzz.height = TH;
    const g = fuzz.getContext('2d'), r = seeded(7);
    g.fillStyle = '#808080';
    g.fillRect(0, 0, 1024, TH);
    for (let i = 0; i < 90; i++) {
      const x = r() * 1024, y = r() * TH, s = 20 + r() * 70, q = g.createRadialGradient(x, y, 0, x, y, s), c = r() < .5 ? 0 : 255;
      q.addColorStop(0, `rgba(${c},${c},${c},.10)`); q.addColorStop(1, `rgba(${c},${c},${c},0)`);
      g.fillStyle = q; g.fillRect(x - s, y - s, s * 2, s * 2);
    }
    for (let i = 0; i < 9000; i++) {
      const x = r() * 1024, y = r() * TH, a = r() * 6.283, l = 3 + r() * 11, c = r() < .5 ? 0 : 255;
      g.strokeStyle = `rgba(${c},${c},${c},${(.05 + r() * .16).toFixed(3)})`;
      g.lineWidth = .5 + r();
      g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a) * l * .5 + r() * 4 - 2, y + Math.sin(a) * l * .5 + r() * 4 - 2, x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
    return fuzz;
  }
  /* the logo's stripes: in from each edge by turns, thinner toward the tip */
  function stripes(g, W, ink) {
    g.save();
    g.fillStyle = ink; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 4; g.shadowOffsetY = 3;
    [[.735, 1], [.79, 0], [.835, 1], [.885, 0], [.925, 1], [.96, 0]].forEach(([u, top], i) => {
      const x = u * W, w = W * (.036 - i * .0035), lean = W * (.045 - i * .004), y = v => top ? v * TH : TH - v * TH;
      g.beginPath(); g.moveTo(x - w / 2, y(-.02)); g.lineTo(x + w / 2, y(-.02));
      g.quadraticCurveTo(x + w * .75, y(.26), x + lean, y(.52));
      g.quadraticCurveTo(x - w * .35, y(.3), x - w / 2, y(-.02)); g.fill();
    });
    g.restore();
  }
  const cloth = new Map();
  function felt(name) {
    if (cloth.has(name)) return cloth.get(name);
    const [word, body, ink, band, , tiger] = spec(name), W = Math.round(TH * ratio(name)), c = document.createElement('canvas'), g = c.getContext('2d'), z = Math.min(1, 2048 / W);
    c.width = Math.round(W * z); c.height = Math.round(TH * z);
    g.scale(z, z);
    g.fillStyle = body;
    g.fillRect(0, 0, W, TH);
    const bw = TH * .13;
    g.save();
    g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 5; g.shadowOffsetX = 2;
    g.fillStyle = band; g.fillRect(-20, -20, bw + 20, TH + 40);
    g.restore();
    g.setLineDash([9, 7]); g.lineWidth = 2.4;
    g.strokeStyle = 'rgba(0,0,0,.32)';
    [bw * .16, bw * .84].forEach(x => { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, TH); g.stroke(); });
    /* sewn letters, sized to the cloth. The mesh tapers them toward the tip. */
    const x0 = bw + TH * .09, x1 = W * (tiger ? .7 : .86), room = x1 - x0;
    g.font = '400 300px "League Gothic", Impact, "Arial Narrow", sans-serif';
    g.textBaseline = 'alphabetic';
    const m = g.measureText(word), cap = m.actualBoundingBoxAscent || 216, k = TH * .64 / cap;
    let sx = room / (m.width * k);
    sx = Math.max(.5, Math.min(1.3, sx));
    g.save();
    g.translate(x0 + Math.max(0, room - m.width * k * sx) * .3, TH * .5 + TH * .32);
    g.scale(k * sx, k);
    g.save();
    g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 5; g.shadowOffsetX = 2; g.shadowOffsetY = 4;
    g.fillStyle = ink; g.fillText(word, 0, 0);
    g.restore();
    g.setLineDash([10, 8]); g.lineWidth = 3; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(0,0,0,.22)'; g.strokeText(word, 0, 0);
    g.restore();
    g.setLineDash([]);
    if (tiger) stripes(g, W, ink);
    g.globalCompositeOperation = 'overlay';
    g.globalAlpha = word ? .75 : .32;
    for (let x = 0; x < W; x += 1024) g.drawImage(fibres(), x, 0);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    cloth.set(name, c);
    return c;
  }
  /* a flat picture of one pennant */
  const stills = new Map();
  function still(name) {
    if (stills.has(name)) return stills.get(name);
    const t = felt(name), h = 128, w = Math.round(h * ratio(name)), c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = w; c.height = h;
    for (let x = 0; x < w; x++) {
      const k = taper(x / w) * h * .98 + 3;
      g.drawImage(t, x / w * t.width, 0, t.width / w, TH, x, (h - k) / 2, 1.5, k);
    }
    g.globalCompositeOperation = 'destination-in';
    const e = h * .01, f = h * TIP / 2;
    g.beginPath(); g.moveTo(0, e); g.lineTo(w, h / 2 - f); g.lineTo(w, h / 2 + f); g.lineTo(0, h - e); g.closePath(); g.fill();
    const u = c.toDataURL('image/png');
    stills.set(name, u);
    return u;
  }

  /* ---------- drawing ---------- */
  const VS = `#version 300 es
  in vec3 p; in vec3 n; in vec2 uv;
  uniform vec2 res, mid, jit; uniform float shad, high;
  out vec3 vn; out vec2 vt; out float vz;
  void main(){
    vec3 q = p; vz = p.z;
    if (shad > .5) { float z = p.z + high; q.xy += z * vec2(.30, .62) + vec2(1.5, 3.) + jit * (1.2 + z * .11); q.z = 0.; }
    float f = 1500. / (1500. - q.z);
    vec2 s = (mid + (q.xy - mid) * f) / res * 2. - 1.;
    gl_Position = vec4(s.x, -s.y, -q.z / 3000., 1.);
    vn = n; vt = uv;
  }`;
  const FS = `#version 300 es
  precision highp float;
  in vec3 vn; in vec2 vt; in float vz;
  uniform sampler2D tx, fz, t2; uniform float shad, glow, blend, plain;
  out vec4 o;
  void main(){
    if (shad > .5) { o = vec4(.2); return; }
    vec3 N = normalize(vn); float back = step(N.z, 0.); N *= mix(1., -1., back);
    vec3 c = mix(texture(tx, vt).rgb, texture(t2, vt).rgb, blend);
    float b = (texture(fz, vt * vec2(2.3, 1.)).r - .5) * (1. - .6 * plain);
    float d = dot(normalize(N + vec3(b * .5, b * .5, 0.)), normalize(vec3(-.42, -.62, .72)));
    float l = .34 + .92 * max(d, 0.);
    l = mix(l, .36 + .64 * min(l, 1.04), plain);
    c = c * l + vec3(1., .96, .9) * pow(1. - abs(N.z), 2.) * .10;
    c = mix(c, c * .62, back) + glow * .05;
    o = vec4(c, 1.);
  }`;
  const VQ = `#version 300 es
  in vec2 p; out vec2 t; void main(){ t = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const FQ = `#version 300 es
  precision highp float; in vec2 t; uniform sampler2D tx; uniform vec4 ink; out vec4 o;
  void main(){ vec2 d = 1. / vec2(textureSize(tx, 0)); float a = texture(tx, t).r * .16;
    for (int i = 0; i < 9; i++) { float k = float(i), q = k * 2.4, l = 1.2 + k * .5; a += texture(tx, t + vec2(cos(q), sin(q)) * l * d).r * .0933; }
    a = min(a, 1.) * ink.a; o = vec4(ink.rgb * a, a); }`;
  const VT = `#version 300 es
  in vec3 p; uniform vec2 res, mid; uniform float dpr;
  void main(){ float f = 1500. / (1500. - p.z); vec2 s = (mid + (p.xy - mid) * f) / res * 2. - 1.; gl_Position = vec4(s.x, -s.y, -.9, 1.); gl_PointSize = 9. * dpr; }`;
  const FT = `#version 300 es
  precision mediump float; out vec4 o;
  void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q); float a = 1. - smoothstep(.72, 1., r);
    float l = .55 + .6 * max(0., dot(normalize(vec3(q, sqrt(max(0., 1. - r)))), normalize(vec3(-.5, -.6, .7))));
    l += pow(max(0., 1. - length(q - vec2(-.3, -.38)) * 2.4), 2.) * .7;
    o = vec4(vec3(.93, .92, .9) * l * a, a); }`;

  const NX = 20, NY = 6, NV = (NX + 1) * (NY + 1);

  function make(stage, opt = {}) {
    const cv = document.createElement('canvas');
    cv.className = 'wall-cv';
    cv.setAttribute('aria-hidden', 'true');
    stage.prepend(cv);
    const still0 = () => !!opt.calm?.();
    const gl = cv.getContext('webgl2', {alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power'});
    let W = 0, H = 0, dpr = 1, list = [], hot = -1, grab = null, t = 0, acc = 0, last = 0, raf = 0, seen = false, dirty = true, dead = !gl, poke = 0, idle = 0;
    /* no WebGL: the same pennants in the same places, as pictures */
    const flat = () => {
      stage.classList.add('flat');
      cv.remove();
      let b = stage.querySelector('.wall-flat');
      if (!b) { b = document.createElement('div'); b.className = 'wall-flat'; stage.prepend(b); }
      W = stage.clientWidth; H = stage.clientHeight;
      if (!W || !H || !list.length) return;
      place().forEach((q, i) => { const p = list[i]; p.x = q.x; p.y = q.y; p.L = q.L; p.H = q.H; p.rot = q.rot; });
      b.innerHTML = list.map(p => `<img alt="" src="${still(p.name)}" style="left:${p.x}px;top:${p.y}px;width:${p.L}px;height:${p.H}px;rotate:${p.rot}rad">`).join('');
    };

    let R = null;
    function boot() {
      const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
      const prog = (v, f, at) => { const x = gl.createProgram(); gl.attachShader(x, sh(gl.VERTEX_SHADER, v)); gl.attachShader(x, sh(gl.FRAGMENT_SHADER, f)); at.forEach((n, i) => gl.bindAttribLocation(x, i, n)); gl.linkProgram(x); const u = {}; for (let i = 0; i < gl.getProgramParameter(x, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(x, i).name; u[n] = gl.getUniformLocation(x, n); } return {x, u}; };
      R = {cloth: prog(VS, FS, ['p', 'n', 'uv']), quad: prog(VQ, FQ, ['p']), tack: prog(VT, FT, ['p']), vb: gl.createBuffer(), ub: gl.createBuffer(), ib: gl.createBuffer(), qb: gl.createBuffer(), tb: gl.createBuffer(), fb: gl.createFramebuffer(), ft: gl.createTexture(), tex: new Map(), va: gl.createVertexArray(), vq: gl.createVertexArray(), vt: gl.createVertexArray()};
      gl.bindVertexArray(R.vq); gl.bindBuffer(gl.ARRAY_BUFFER, R.qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(R.vt); gl.bindBuffer(gl.ARRAY_BUFFER, R.tb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);
      R.fz = upload(fibres(), true);
    }
    function upload(c, wrap) {
      const x = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, x);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const w = wrap ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
      const e = gl.getExtension('EXT_texture_filter_anisotropic');
      if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      return x;
    }

    /* ---------- hanging them ---------- */
    let pos, nor;
    function geometry() {
      const n = list.length;
      pos = new Float32Array(n * NV * 6);
      const uv = new Float32Array(n * NV * 2), ix = new Uint16Array(n * NX * NY * 6);
      let a = 0, b = 0;
      for (let k = 0; k < n; k++) {
        for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { uv[a++] = i / NX; uv[a++] = j / NY; }
        for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const o = k * NV + j * (NX + 1) + i; ix[b++] = o; ix[b++] = o + 1; ix[b++] = o + NX + 1; ix[b++] = o + 1; ix[b++] = o + NX + 2; ix[b++] = o + NX + 1; }
      }
      gl.bindVertexArray(R.va);
      gl.bindBuffer(gl.ARRAY_BUFFER, R.vb); gl.bufferData(gl.ARRAY_BUFFER, pos.byteLength, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
      gl.bindBuffer(gl.ARRAY_BUFFER, R.ub); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, R.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
    }
    function rest(p, i, j, sw, out) {
      const u = i / NX, v = j / NY, s = p.s * (1 + p.lift * grow(p)), L = p.L * s, h = p.H * s;
      const w = (v - .5) * h * taper(u), lx = u * L, ly = h * .5 + (p.roll ? w * Math.cos(p.roll) : w), a = p.rot + sw, c = Math.cos(a), q = Math.sin(a);
      out[0] = p.x + lx * c - ly * q;
      out[1] = p.y + lx * q + ly * c;
      out[2] = 3 + p.belly * Math.sin(u * 3.0) * 10 + Math.pow(u, 1.4) * p.curl + p.lift * (16 + 30 * u) + (p.roll ? w * Math.sin(p.roll) : 0);
    }
    /* a chart bar keeps its length when it lifts */
    const grow = p => p.firm > 2 ? 0 : .05;
    const O = [0, 0, 0];
    function seat(p, sw) {
      for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
        const k = (j * (NX + 1) + i) * 3, u = i / NX;
        rest(p, i, j, sw, O);
        p.q[k] = p.o[k] = O[0]; p.q[k + 1] = p.o[k + 1] = O[1]; p.q[k + 2] = p.o[k + 2] = O[2] + (sw ? 0 : u * 7 * Math.sin(u * 6.5 + p.ph));
      }
      sizes(p);
    }
    function sizes(p) {
      for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
        const u = i / NX, v = j / NY - .5, n = j * (NX + 1) + i, h = p.H * p.s, L = p.L * p.s / NX;
        p.lh[n] = Math.hypot(L, v * h * (taper(u + 1 / NX) - taper(u)));
        p.lv[n] = h * taper(u) / NY;
      }
    }
    /* the part of the stage that pennants hang in; the rest is room to swing */
    const hang = () => {
      const r = typeof opt.region === 'function' ? opt.region() : opt.region;
      if (!r) return {x: 0, y: 0, w: W, h: H};
      const a = r.getBoundingClientRect(), b = stage.getBoundingClientRect();
      return {x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height};
    };
    const room = () => hang().w || stage.clientWidth || innerWidth;
    const place = () => { const g = hang(); return (opt.layout || rows)(g.w, g.h, list.map(p => ({name: p.name, r: ratio(p.name), big: p.big})), opt).map(q => ({...q, x: q.x + g.x, y: q.y + g.y})); };
    function arrange(keep) {
      if (!W || !H || !list.length) return;
      const poses = place();
      list.forEach((p, i) => {
        const q = poses[i], fresh = p.L === undefined;
        Object.assign(p, {x: q.x, y: q.y, L: q.L, H: q.H, rot: q.rot, s: 1});
        if (fresh || !keep) seat(p, fresh && p.t0 !== null ? 1.35 : 0); else seat(p, p.sw = p.t0 === null ? 0 : swing(Math.max(0, t - p.t0)));
      });
      dirty = true;
    }
    let wanted = [];
    function set(items) {
      wanted = items;
      if (opt.limit) items = items.slice(0, opt.limit(room()));
      const old = new Map(list.map(p => [p.name, p])), r = seeded(11);
      let n = 0;
      list = items.map((it, i) => {
        const a = r(), b = r(), c = r(), e = old.get(it.name);
        if (e) return Object.assign(e, it);
        return {...it, q: new Float32Array(NV * 3), o: new Float32Array(NV * 3), lh: new Float32Array(NV), lv: new Float32Array(NV), ph: a * 6.283, belly: .5 + b, curl: (9 + c * 16) * (opt.firm ? .3 : 1), firm: opt.firm || 1, lift: 0, t0: still0() ? null : t + .12 + n++ * .055};
      });
      hot = -1;
      if (dead) return flat();
      if (!R) { try { boot(); } catch (e) { console.warn(e); dead = true; return flat(); } }
      list.forEach(p => [p.name, p.into].forEach(k => { if (k && !R.tex.has(k)) R.tex.set(k, upload(felt(k))); }));
      geometry();
      arrange(true);
      wake();
    }

    /* ---------- cloth ---------- */
    let px = -1e4, py = -1e4, pvx = 0, pvy = 0;
    function step(dt) {
      t += dt;
      const dt2 = dt * dt, front = (t * .36 % 1.9 - .35) * W * 1.15, wide = Math.max(180, W * .2);
      poke *= .965;
      for (let n = 0; n < list.length; n++) {
        const p = list[n];
        if (p.gone) continue;
        if (p.t0 === null) p.t0 = -10;
        const age = t - p.t0;
        if (age < 0) continue;
        const sw = swing(age), turn = sw - (p.sw ?? 1.35);
        p.sw = sw;
        if (turn) spin(p, turn);
        p.lift += ((hot === n ? 1 : 0) - p.lift) * .14;
        const q = p.q, o = p.o, kk = (age < 1.4 ? 190 : 74) * p.firm, g = (p.x + p.L * .5 - front) / wide, G = .20 + .9 * Math.exp(-g * g) + Math.min(1.8, Math.abs(poke)), amp = Math.min(1, p.L / 330) / (p.firm * .7 + .3);
        for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
          const k = (j * (NX + 1) + i) * 3, u = i / NX, v = j / NY - .5;
          rest(p, i, j, sw, O);
          if (!i) { q[k] = o[k] = O[0]; q[k + 1] = o[k + 1] = O[1]; q[k + 2] = o[k + 2] = O[2]; continue; }
          const x = q[k], y = q[k + 1], z = q[k + 2], w = G * Math.pow(u, .85) * amp;
          const kn = opt.near === undefined ? i < 3 ? 620 : kk : kk + Math.max(0, 620 - kk) * Math.max(0, 1 - i / 9);
          let ax = (O[0] - x) * kn, ay = (O[1] - y) * kn, az = (O[2] - z) * (kn * .62);
          az += w * (1050 * Math.sin(u * 7.2 - t * 7.4 + p.ph + v * 1.3) + 560 * Math.sin(u * 3.2 - t * 3.6 + p.ph * 2.3));
          ay += w * 190 * Math.sin(u * 4.1 - t * 5.3 + p.ph);
          const dx = x - px, dy = y - py, dd = dx * dx + dy * dy;
          if (dd < 14400) { const f = 1 - dd / 14400; ax += pvx * f * 26; ay += pvy * f * 26; az += Math.min(2600, (Math.abs(pvx) + Math.abs(pvy)) * 60) * f; }
          const damp = .955;
          let vx = (x - o[k]) * damp, vy = (y - o[k + 1]) * damp, vz = (z - o[k + 2]) * damp;
          o[k] = x; o[k + 1] = y; o[k + 2] = z;
          q[k] = x + vx + ax * dt2; q[k + 1] = y + vy + ay * dt2; q[k + 2] = z + vz + az * dt2;
        }
        if (grab && grab.n === n) hold(p);
        for (let it = 0; it < 3; it++) {
          for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
            const m = j * (NX + 1) + i;
            if (i < NX) link(q, m, m + 1, p.lh[m] * (1 + p.lift * grow(p)), i === 0);
            if (j < NY && i) link(q, m, m + NX + 1, p.lv[m], false);
          }
          if (grab && grab.n === n) hold(p);
        }
        if (!p.high) for (let k = 2; k < q.length; k += 3) if (q[k] < 1.5) q[k] = 1.5;
      }
      pvx *= .8; pvy *= .8;
    }
    const swing = a => a < 3 ? 1.35 * Math.exp(-2.7 * a) * Math.cos(5.4 * a) : 0;
    function spin(p, a) {
      const c = Math.cos(a), s = Math.sin(a);
      for (const b of [p.q, p.o]) for (let k = 0; k < b.length; k += 3) { const x = b[k] - p.x, y = b[k + 1] - p.y; b[k] = p.x + x * c - y * s; b[k + 1] = p.y + x * s + y * c; }
    }
    function link(q, a, b, L, pin) {
      const i = a * 3, j = b * 3, dx = q[j] - q[i], dy = q[j + 1] - q[i + 1], dz = q[j + 2] - q[i + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, e = (d - L) / d * (pin ? .9 : .45);
      if (!pin) { q[i] += dx * e; q[i + 1] += dy * e; q[i + 2] += dz * e; }
      q[j] -= dx * e; q[j + 1] -= dy * e; q[j + 2] -= dz * e;
    }
    function hold(p) {
      const k = grab.v * 3, hx = p.x, hy = p.y + p.H * .5, dx = px - hx, dy = py - hy, d = Math.hypot(dx, dy) || 1, m = Math.min(d, grab.reach);
      p.q[k] = hx + dx / d * m; p.q[k + 1] = hy + dy / d * m; p.q[k + 2] = 70;
    }

    /* ---------- frame ---------- */
    function draw() {
      if (dead || !R || !W || !list.length) return;
      const n = list.length, w = cv.width, h = cv.height;
      let a = 0;
      for (const p of list) {
        const q = p.q;
        for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
          const m = j * (NX + 1) + i, k = m * 3, l = (i ? m - 1 : m) * 3, r = (i < NX ? m + 1 : m) * 3, u = (j ? m - NX - 1 : m) * 3, d = (j < NY ? m + NX + 1 : m) * 3;
          const ax = q[r] - q[l], ay = q[r + 1] - q[l + 1], az = q[r + 2] - q[l + 2], bx = q[d] - q[u], by = q[d + 1] - q[u + 1], bz = q[d + 2] - q[u + 2];
          pos[a++] = q[k]; pos[a++] = q[k + 1]; pos[a++] = q[k + 2];
          const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, s = Math.hypot(x, y, z) || 1;
          pos[a++] = x / s; pos[a++] = y / s; pos[a++] = z / s;
        }
      }
      const up = list.map(p => still0() || p.t0 === null || t >= p.t0), on = list.map((p, i) => up[i] && !p.gone);
      gl.bindBuffer(gl.ARRAY_BUFFER, R.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);
      const C = R.cloth, cnt = NX * NY * 6;
      gl.useProgram(C.x);
      gl.uniform2f(C.u.res, W, H); gl.uniform2f(C.u.mid, W / 2, H / 2);
      gl.uniform1i(C.u.tx, 0); gl.uniform1i(C.u.fz, 1); gl.uniform1i(C.u.t2, 2);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, R.fz);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, R.fz);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, R.fz);
      gl.bindVertexArray(R.va);
      /* soft shadow: five slightly shifted casts, added up */
      gl.bindFramebuffer(gl.FRAMEBUFFER, R.fb);
      gl.viewport(0, 0, R.fw, R.fh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      gl.uniform1f(C.u.shad, 1);
      for (const [jx, jy] of [[0, 0], [1, .3], [-.8, .6], [.3, -1], [-.4, -.7]]) { gl.uniform2f(C.u.jit, jx, jy); for (let i = 0; i < n; i++) if (on[i]) { gl.uniform1f(C.u.high, list[i].high || 0); gl.drawElements(gl.TRIANGLES, cnt, gl.UNSIGNED_SHORT, i * cnt * 2); } }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(R.quad.x); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, R.ft); gl.uniform1i(R.quad.u.tx, 0);
      const s = opt.shade || [.30, .09, 0, .42]; gl.uniform4f(R.quad.u.ink, ...s);
      gl.bindVertexArray(R.vq); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.useProgram(C.x); gl.uniform1f(C.u.shad, 0); gl.uniform2f(C.u.jit, 0, 0);
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, R.fz); gl.activeTexture(gl.TEXTURE0);
      gl.bindVertexArray(R.va);
      for (let i = 0; i < n; i++) if (on[i]) { const p = list[i]; gl.uniform1f(C.u.glow, p.lift + (p.high || 0) * .014); gl.uniform1f(C.u.blend, p.blend || 0); gl.uniform1f(C.u.plain, p.name.startsWith('bar:') ? 1 : p.blend || 0); if (list[i].into) { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, R.tex.get(list[i].into)); gl.activeTexture(gl.TEXTURE0); } gl.bindTexture(gl.TEXTURE_2D, R.tex.get(list[i].name)); gl.drawElements(gl.TRIANGLES, cnt, gl.UNSIGNED_SHORT, i * cnt * 2); }
      /* a tack in each corner of the header strip */
      const tk = [];
      list.forEach((p, i) => { if (!up[i] || p.bare) return; const f = .5 / NX * p.L * .5, T = [0, NY]; T.forEach((j, z) => { const k = j * (NX + 1) * 3; tk.push(p.q[k] + Math.cos(p.rot) * f + (z ? 1 : -1) * Math.sin(p.rot) * 6, p.q[k + 1] + (z ? -8 : 8), 6 + p.lift * 16); }); });
      gl.enable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      gl.useProgram(R.tack.x); gl.uniform2f(R.tack.u.res, W, H); gl.uniform2f(R.tack.u.mid, W / 2, H / 2); gl.uniform1f(R.tack.u.dpr, dpr * Math.max(.7, Math.min(1.1, (list[0]?.H || 90) / 95)));
      gl.bindVertexArray(R.vt); gl.bindBuffer(gl.ARRAY_BUFFER, R.tb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(tk), gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, tk.length / 3);
      gl.bindVertexArray(null);
    }
    function size() {
      W = stage.clientWidth; H = stage.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
      if (dead) { if (opt.limit && wanted.length && list.length !== Math.min(wanted.length, opt.limit(room()))) set(wanted); else flat(); return; }
      if (!W || !H) return;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      if (R) {
        R.fw = Math.max(1, Math.round(W * .7)); R.fh = Math.max(1, Math.round(H * .7));
        gl.bindTexture(gl.TEXTURE_2D, R.ft); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, R.fw, R.fh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.bindFramebuffer(gl.FRAMEBUFFER, R.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, R.ft, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      if (opt.limit && wanted.length && list.length !== Math.min(wanted.length, opt.limit(room()))) return set(wanted);
      arrange(true);
      if (still0()) draw(); else wake();
    }
    /* the ad covers everything while it plays, so the cloth warms up and then waits */
    const covered = () => t > .4 && document.documentElement.classList.contains('ad-on');
    const shown = () => W && !document.hidden && !stage.closest('.screen:not(.on), .view:not(.on)') && !covered();
    function frame(now) {
      raf = 0;
      if (dead) return;
      if (!seen || !shown()) { last = 0; clearTimeout(idle); if (seen && !document.hidden) idle = setTimeout(wake, 500); return; }
      raf = requestAnimationFrame(frame);
      if (still0()) { if (dirty) { list.forEach((p, i) => { p.lift = hot === i ? 1 : 0; seat(p, 0); }); draw(); dirty = false; } last = now; return; }
      acc += last ? Math.min(.05, (now - last) / 1000) : 1 / 60; last = now;
      let k = 0;
      while (acc >= 1 / 60 && k++ < 3) { step(1 / 60); acc -= 1 / 60; }
      draw();
    }
    function wake() { if (!raf && !dead) raf = requestAnimationFrame(frame); }

    /* ---------- hands ---------- */
    function at(x, y) {
      let best = -1, z = -1;
      list.forEach((p, i) => {
        if (p.gone) return;
        const dx = x - p.x, dy = y - p.y, c = Math.cos(p.rot), s = Math.sin(p.rot), lx = dx * c + dy * s, ly = -dx * s + dy * c - p.H / 2, u = lx / p.L;
        if (u > -.03 && u < 1.03 && Math.abs(ly) < p.H / 2 * taper(u) + 7 && u + p.lift > z) { best = i; z = u + p.lift; }
      });
      return best;
    }
    const local = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    function setHot(i) {
      if (i === hot) return;
      hot = i; dirty = true;
      stage.style.cursor = i >= 0 && opt.onPick ? 'pointer' : '';
      const p = list[i];
      opt.onHover?.(p ? p.name : null, p ? {x: p.x, y: p.y, w: p.L, h: p.H, W, H} : null);
      wake();
    }
    let down = null, picked = null;
    stage.addEventListener('pointermove', e => {
      const [x, y] = local(e);
      if (x === px && y === py) return; /* the page moved, not the hand */
      if (px > -9e3) { pvx = Math.max(-60, Math.min(60, pvx * .4 + (x - px))); pvy = Math.max(-60, Math.min(60, pvy * .4 + (y - py))); }
      px = x; py = y;
      if (down) { down.m += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0); if (down.m > 7 && !grab && down.n >= 0 && e.pointerType === 'mouse' && !still0()) { const p = list[down.n]; let b = 0, bd = 1e9; for (let v = 0; v < NV; v++) { if (v % (NX + 1) < 5) continue; const d = Math.hypot(p.q[v * 3] - down.x, p.q[v * 3 + 1] - down.y); if (d < bd) { bd = d; b = v; } } grab = {n: down.n, v: b, reach: p.L * (b % (NX + 1)) / NX * 1.06 + 4}; stage.classList.add('grabbing'); setHot(-1); } }
      if (e.pointerType === 'mouse' && !grab) setHot(at(x, y));
      wake();
    });
    stage.addEventListener('pointerdown', e => { const [x, y] = local(e); px = x; py = y; down = {x, y, m: 0, n: at(x, y)}; if (e.pointerType === 'mouse' && down.n >= 0) { e.preventDefault(); try { stage.setPointerCapture(e.pointerId); } catch (_) {} } });
    const up = e => { const d = down; down = null; stage.classList.remove('grabbing'); if (grab) { grab = null; return; } picked = d && e.type === 'pointerup' && d.m < 10 && d.n >= 0 ? list[d.n].name : null; if (e.pointerType !== 'mouse') px = py = -1e4; };
    stage.addEventListener('pointerup', up);
    /* open on click, not on finger up, or the same tap lands on the sheet that just opened and closes it */
    stage.addEventListener('click', () => { const n = picked; picked = null; if (n) opt.onPick?.(n); });
    stage.addEventListener('pointercancel', up);
    stage.addEventListener('pointerleave', () => { if (!grab) { px = py = -1e4; setHot(-1); } });
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; flat(); });

    const io = new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen) { dirty = true; wake(); } }, {threshold: opt.near ?? .02});
    io.observe(stage);
    const ro = new ResizeObserver(size);
    ro.observe(stage);
    document.addEventListener('visibilitychange', wake);
    if (!dead) { try { boot(); } catch (e) { console.warn("Pennant wall is flat:", e.message); dead = true; } }
    size();
    if (opt.items) set(opt.items);
    /* ---------- one pennant, moved by hand ---------- */
    const get = name => list.find(p => p.name === name);
    /* the cloth goes along with most of the move and lags with the rest, more toward the tip */
    function pose(name, v, keep = .88) {
      const p = get(name);
      if (!p || !p.q) return;
      const a = [], b = [0, 0, 0];
      for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { rest(p, i, j, p.sw || 0, b); a.push(b[0], b[1], b[2]); }
      Object.assign(p, v);
      for (let j = 0, k = 0; j <= NY; j++) for (let i = 0; i <= NX; i++, k += 3) {
        const m = i ? 1 - (1 - keep) * i / NX : 1;
        rest(p, i, j, p.sw || 0, b);
        for (let c = 0; c < 3; c++) { const d = (b[c] - a[k + c]) * m; p.q[k + c] += d; p.o[k + c] += d; }
      }
      sizes(p);
      dirty = true;
      wake();
    }
    /* the whole stage moved: cloth is heavy, so it trails behind */
    function drag(name, dx, dy, k = .5) {
      const p = get(name);
      if (!p) return;
      for (let j = 0; j <= NY; j++) for (let i = 1; i <= NX; i++) { const n = (j * (NX + 1) + i) * 3, m = k * i / NX; p.q[n] -= dx * m; p.o[n] -= dx * m * .8; p.q[n + 1] -= dy * m; p.o[n + 1] -= dy * m * .8; }
    }
    const hide = (name, gone, bare = gone) => { const p = get(name); if (p) { p.gone = gone; p.bare = bare; dirty = true; wake(); } };
    /* hand a pennant to another wall without losing a fold */
    const take = name => { const p = get(name); return {q: p.q.slice(), o: p.o.slice(), x: p.x, y: p.y, ph: p.ph, belly: p.belly}; };
    function give(name, was) {
      const p = get(name);
      if (!p) return;
      Object.assign(p, {ph: was.ph, belly: was.belly, t0: -10, sw: 0, lift: 0, gone: false, bare: false});
      for (let k = 0; k < p.q.length; k += 3) for (const [to, from] of [[p.q, was.q], [p.o, was.o]]) { to[k] = from[k] - was.x + p.x; to[k + 1] = from[k + 1] - was.y + p.y; to[k + 2] = from[k + 2]; }
      sizes(p);
      dirty = true;
      wake();
    }
    return {
      set, get, pose, drag, hide, take, give,
      gust: v => { poke = Math.max(-1.6, Math.min(1.6, poke + v)); wake(); },
      focus: name => setHot(list.findIndex(p => p.name === name)),
      replay: (wait = 0) => { if (dead || still0()) return; list.forEach((p, i) => { p.t0 = t + wait + .05 + i * .035; p.sw = 1.35; seat(p, 1.35); }); wake(); },
      get flat() { return dead; }
    };
  }

  /* rows of pennants that fill the wall edge to edge, each a little crooked */
  function rows(W, H, items, o) {
    const pad = o.pad ? o.pad(W) : Math.max(16, Math.min(40, W * .032)), VG = .24, HG = .16;
    const sum = items.reduce((a, p) => a + p.r * (p.big || 1), 0), n = items.length;
    let R = 1, want = 0;
    for (let k = 1; k <= n; k++) { const h = Math.min((W - pad * 2) / (sum / k + HG * (n / k - 1)), (H - 20) / (k + VG * (k - 1)), o.tallest || 170); if (h > want) { want = h; R = k; } }
    const gap = want * HG;
    const out = [], r = seeded(23), lines = Array.from({length: R}, () => []), load = lines.map(() => 0), most = Math.ceil(n / R);
    items.map((p, i) => [p.r * (p.big || 1), i]).sort((a, b) => b[0] - a[0]).forEach(([w, i]) => {
      let b = -1;
      load.forEach((l, k) => { if (lines[k].length < most && (b < 0 || l < load[b])) b = k; });
      lines[b].push(i); load[b] += w;
    });
    lines.forEach(l => l.sort((a, b) => (a * 7) % 11 - (b * 7) % 11));
    const hs = lines.map(l => { const s = l.reduce((a, i) => a + items[i].r * (items[i].big || 1), 0); return Math.min(want * 1.12, (W - pad * 2 - gap * (l.length - 1)) / s); });
    const tot = hs.reduce((a, h) => a + h, 0), top = Math.max(10, Math.min(24, want * .16)), k = Math.min(1, (H - top * 2 - want * .2 * (lines.length - 1)) / tot), vg = lines.length > 1 ? Math.min(want * .4, (H - top * 2 - tot * k) / (lines.length - 1)) : 0;
    let y = lines.length > 1 ? (H - tot * k - vg * (lines.length - 1)) / 2 : (H - tot * k) / 2;
    lines.forEach((l, li) => {
      const h = hs[li] * k, w = l.reduce((a, i) => a + items[i].r * (items[i].big || 1) * h, 0), sp = l.length > 1 ? (W - pad * 2 - w) / (l.length - 1) : 0;
      let x = pad + (l.length === 1 ? (W - pad * 2 - w) / 2 : 0);
      l.forEach(i => {
        const b = items[i].big || 1, ph = h * b, L = ph * items[i].r, rot = (r() - .5) * .12;
        out[i] = {x, y: y + (h - ph) / 2 + (r() - .5) * h * .14 - Math.sin(rot) * L * .5, L, H: ph, rot};
        x += L + sp;
      });
      y += h + vg;
    });
    return out;
  }

  return {make, still, ratio, spec, names: Object.keys(P)};
})();
