/* Northbound. This file decides which screen you see and what every button does. */
import config from '../config.js';
import {session} from './session.js';
import {actions} from './actions.js';
import {sounds, care} from './care.js';
import {notAllowed, OPEN, kindsOn, YEAR, TIMES, QA_TOPICS, OTYPE, CAPS, NOTIFY, REPLY, FIELD} from './lists.js';
import {$, $$, esc, icon, calm, toast, hush, sheet, shut, sure, doneBox, busy, confetti, face, kidFace, yr, chip, opt, and, lower, cap, count, ago, said, soon, when, clock, callTime, callWhen, EASE, EASE_OUT, EXIT, LOGO, DAY} from './ui.js';
import {NAV, VIEWS, dots, profile, places, alumOf, chatLive, queue, opener, clubChips, fieldChips, pageCard, shared} from './views.js';
import {joinForm, fromPage} from './join.js';

const params = new URLSearchParams(location.search), framed = window.parent !== window, html = document.documentElement;
/* only on your own computer: use Google's test servers instead of the real ones */
const TEST = /^(localhost|127\.0\.0\.1|[a-z]+\.localhost)$/.test(location.hostname) && params.get('test');
const PRACTICE = !config.firebase && !TEST;
const prac = PRACTICE ? await import('./practice.js') : null;
const CARE = care(PRACTICE);
const db = PRACTICE ? prac.open({as: params.get('as') || '', framed, room: params.get('room') || ''}) : (await import('./live.js')).open(TEST ? {apiKey: 'demo', projectId: TEST, authDomain: 'demo'} : config.firebase, TEST ? 'school.example' : config.school, TEST ? {auth: 'http://127.0.0.1:9099', host: location.hostname, port: 8180} : null);
const S = session(db, changed, e => console.warn(e.code || e.message)), A = actions(db, () => S.D);
const ui = {q: '', field: '', qs: 'top', rs: 'all', ps: 'student', pq: '', tab: '', edit: ''};
const D = () => S.D;

/* ---------- painting: at most once per frame, and only what's different ---------- */
let due = 0, drawn = {}, navFor = '';
function changed() { if (!due) due = requestAnimationFrame(() => { due = 0; paint(); }); }
const SCREEN = {start: 's-load', out: 's-in', 'new-student': 's-setup', 'new-alum': 's-join', closed: 's-note', off: 's-note', waiting: 's-note', in: 's-app'};
function paint() {
  const d = D();
  if (!['in', 'waiting'].includes(d.stage)) ui.edit = '';
  const id = ui.edit === 'setup' ? 's-setup' : ui.edit === 'join' ? 's-join' : SCREEN[d.stage];
  if (id === 's-note') note();
  if (id === 's-setup' && cur !== id) setup();
  if (id === 's-join' && cur !== id) join();
  if (id === 's-app') { shell(); paintTab(ui.tab); if (push.alum) paintAlum(); if (push.chat) paintChat(); paintDots(); }
  screen(id);
  bar();
}
function shell() {
  const d = D();
  if (navFor === d.role + d.user.uid) return;
  navFor = d.role + d.user.uid; drawn = {}; push.alum = push.chat = ''; talk?.stop(); talk = null;
  Object.assign(ui, {q: '', field: '', qs: 'top', rs: 'all', ps: 'student', pq: '', tab: ''});
  const nav = NAV[d.role], last = d.role === 'teacher' ? null : nav[4];
  $('#stage').innerHTML = nav.map(([k]) => `<section class="view" id="v-${k}" data-tab="${k}"></section>`).join('') + '<section class="view push" id="v-alum" aria-label="Alum page"></section><section class="view push" id="v-chat" aria-label="Chat"></section>';
  $('#tabs').innerHTML = nav.map(([k, i, l]) => `<button type="button" data-go="${k}">${icon(i)}${l}<span class="ndot" hidden aria-label="New"></span></button>`).join('');
  $('#tnav').innerHTML = nav.slice(0, last ? 4 : 5).map(([k, , l]) => `<button type="button" data-go="${k}">${l}<span class="ndot" hidden aria-label="New"></span></button>`).join('');
  $('#me-btn').hidden = !last;
  const hash = location.hash.slice(1), start = nav.some(n => n[0] === hash) ? hash : nav[0][0];
  for (const k in WALL) delete WALL[k];
  tab(start, true);
}
function paintTab(k) {
  const d = D(), v = VIEWS[d.role]?.[k], el = $('#v-' + k);
  if (!v || !el) return;
  if (!drawn[k]) { el.innerHTML = v.shell(d, ui); drawn[k] = {}; }
  for (const [id, want] of Object.entries(v.parts(d, ui))) {
    if (id[0] === '#') { const n = $(id, el); if (n) n.hidden = !want; continue; }
    if (drawn[k][id] === want) continue;
    drawn[k][id] = want;
    const n = $('#' + id, el);
    if (!n) continue;
    const x = n.firstElementChild?.scrollLeft || 0;
    n.innerHTML = want;
    if (x) n.firstElementChild.scrollLeft = x;
  }
  if (k === 'home') { hangHome(); sharpen(el); }
  if (k === 'asks') markSeen();
  if (k === 'inbox') localStorageSet('nb-seen-' + d.user.uid, Date.now());
}
const localStorageSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const localStorageGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
function paintDots() {
  const on = dots(D(), +(localStorageGet('nb-seen-' + D().user.uid) || 0));
  $$('[data-go]').forEach(b => { const n = $('.ndot', b); if (n) n.hidden = !on[b.dataset.go] || (b.dataset.go === ui.tab && ui.tab === 'inbox' && !D().chats.some(c => c.status === 'asked' && c.by !== D().user.uid)); });
}
/* the alum has the request on screen, so the student sees "Seen" */
let seenSoon = 0;
function markSeen() {
  clearTimeout(seenSoon);
  if (!D().requests.some(r => r.status === 'sent')) return;
  seenSoon = setTimeout(() => { if (ui.tab === 'asks' && D().role === 'alum' && document.visibilityState === 'visible' && !push.chat) D().requests.filter(r => r.status === 'sent').forEach(r => A.seen(r).catch(() => {})); }, 1600);
}

/* ---------- screens and tabs, moving the way the demo does ---------- */
let zTop = 1, cur = 's-load', tabTurn = 0;
function screen(id) {
  if (cur === id) return;
  const a = $('#' + cur), b = $('#' + id);
  cur = id;
  /* two quick changes in a row: drop what was still moving, so the right screen always stays */
  for (const x of [a, b]) x.getAnimations().forEach(m => m.cancel());
  b.classList.add('on');
  b.style.zIndex = ++zTop;
  $('meta[name=theme-color]').content = ['s-in', 's-load'].includes(id) ? '#f47b20' : getComputedStyle(document.body).backgroundColor;
  if (id === 's-in') hangIn();
  if (calm() || a.id === 's-load') return a.classList.remove('on');
  b.animate([{opacity: 0, transform: 'translateX(44px)'}, {opacity: 1, transform: 'none'}], {duration: 460, easing: EASE});
  const an = a.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'translateX(-44px)'}], {duration: 300, easing: EXIT, fill: 'forwards'});
  an.onfinish = () => { if (cur !== a.id) a.classList.remove('on'); an.cancel(); };
}
function tab(k, inst) {
  const from = ui.tab, nav = NAV[D().role].map(n => n[0]);
  if (!nav.includes(k)) k = nav[0];
  if (push.alum || push.chat) closeAll(inst);
  ui.tab = k;
  if (!framed) history.replaceState(history.state, '', '#' + k);
  $$('#tabs [data-go], #tnav [data-go], #me-btn').forEach(b => b.dataset.go === k ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  const on = $('#tnav [aria-current]');
  $('#tnav').style.setProperty('--x', on ? on.offsetLeft + 14 + 'px' : 0);
  $('#tnav').style.setProperty('--w', on ? on.offsetWidth - 28 + 'px' : 0);
  paintTab(k); paintDots();
  const b = $('#v-' + k), a = from && from !== k ? $('#v-' + from) : null, n = ++tabTurn;
  $$('#stage > .view:not(.push)').forEach(v => { if (v !== a && v !== b) { v.getAnimations().forEach(x => x.cancel()); v.classList.remove('on', 'under'); v.style.zIndex = ''; } });
  b.getAnimations().forEach(x => x.cancel());
  b.classList.remove('under'); b.classList.add('on');
  if (!a) { if (!inst) rise(b, 0); return; }
  a.getAnimations().forEach(x => x.cancel());
  if (inst || calm()) return a.classList.remove('on');
  const dir = nav.indexOf(k) > nav.indexOf(from) ? 1 : -1;
  if (k === 'home') WALL.home?.gust(-1.4);
  b.style.zIndex = 2; a.style.zIndex = 1;
  b.animate([{opacity: 0, transform: `translateX(${dir * 72}px) scale(.985)`}, {opacity: 1, transform: 'none'}], {duration: 560, easing: EASE_OUT});
  const an = a.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: `translateX(${-dir * 56}px) scale(.97)`}], {duration: 280, easing: EXIT, fill: 'forwards'});
  an.onfinish = () => { if (n === tabTurn) { a.classList.remove('on'); a.style.zIndex = b.style.zIndex = ''; } an.cancel(); };
  rise(b, dir);
}
function rise(v, dir) {
  if (calm()) return;
  [...$$('.hh-copy > *', v), ...$$(':scope > .wrap > *', v)].filter(el => { const r = el.getBoundingClientRect(); return r.height && r.top < innerHeight; }).slice(0, 8).forEach((el, i) => el.animate([{opacity: 0, transform: `translate(${dir * 28}px, 18px)`}, {opacity: 1, transform: 'none'}], {duration: 620, delay: 60 + i * 55, easing: EASE_OUT, fill: 'backwards'}));
}

/* ---------- pages that slide in on top: an alum, a chat ---------- */
const push = {alum: '', chat: ''};
let talk = null, pushZ = 5, depth = 0, skip = false;
function slide(kind, id) {
  const p = $('#v-' + kind), was = push[kind];
  push[kind] = id;
  if (PRACTICE && framed) parent.postMessage({northbound: 'open', kind, id, role: D().role}, '*');
  kind === 'alum' ? paintAlum(true) : paintChat(true);
  if (was) return;
  hush();
  if (!framed) { depth++; history.pushState({nb: depth}, '', location.hash); }
  clearTimeout(p._t);
  $('#s-app').classList.add('pushed'); $('#v-' + ui.tab)?.classList.add('under');
  p.style.zIndex = ++pushZ;
  p.classList.add('on'); p.getBoundingClientRect(); p.classList.add('in');
}
function closeTop() {
  const p = push.chat && push.alum ? (+$('#v-chat').style.zIndex > +$('#v-alum').style.zIndex ? 'chat' : 'alum') : push.chat ? 'chat' : push.alum ? 'alum' : '';
  if (p) closeOne(p);
}
function closeOne(kind, inst) {
  const p = $('#v-' + kind);
  if (!push[kind]) return;
  push[kind] = '';
  if (kind === 'chat') { talk?.stop(); talk = null; }
  if (!push.alum && !push.chat) { $('#s-app').classList.remove('pushed'); $$('.view.under').forEach(v => v.classList.remove('under')); }
  p.classList.toggle('snap', !!inst); p.classList.remove('in');
  clearTimeout(p._t);
  p._t = setTimeout(() => { if (!push[kind]) p.classList.remove('on', 'snap'); }, inst || calm() ? 0 : 460);
}
const closeAll = inst => { closeOne('chat', inst); closeOne('alum', inst); if (depth && !framed) { skip = true; history.go(-depth); } depth = 0; };
const back = () => framed || !history.state?.nb ? closeTop() : history.back();
addEventListener('popstate', () => {
  if (skip) { skip = false; return history.replaceState(null, '', '#' + ui.tab); }
  /* the phone's back button closes what's on top first */
  if ($('#sheet').open) { shut(); if (push.alum || push.chat) history.pushState({nb: depth}, '', location.hash); return; }
  depth = Math.max(0, depth - 1);
  closeTop();
});

/* lists carry a tiny picture. Where a portrait is shown big, the full photo follows. */
const bigOf = new Map();
function sharpen(root) {
  $$('[data-big] img', root).forEach(i => {
    const id = i.parentNode.dataset.big, small = i.src, had = bigOf.get(id);
    const put = src => $$(`[data-big="${CSS.escape(id)}"] img`).forEach(x => { if (x.src === small) x.src = src; });
    if (had?.small === small) return had.src && put(had.src);
    const now = {small, src: ''};
    bigOf.set(id, now);
    db.get('photos/' + id).then(x => { if (x) put(now.src = x.src); }).catch(() => bigOf.set(id, null));
  });
}
let alumHTML = '';
function paintAlum(first) {
  const d = D(), a = alumOf(d, push.alum) || (d.page?.id === push.alum ? d.page : null), p = $('#v-alum');
  if (!a) { if (!first) closeOne('alum'); return; }
  const h = profile(d, a, window.FeltWall.still);
  if (!first && h === alumHTML) return;
  alumHTML = h;
  const top = first ? 0 : p.scrollTop;
  p.innerHTML = h; p.scrollTop = top;
  $('.pbar', p).classList.toggle('scrolled', top > 120);
  hang('alum', $('[data-wall]', p), [...new Set(places({alumni: [{...a, live: true}]}).concat('Newton North'))].reverse().map(name => ({name})), {region: () => $('#v-alum [data-region]'), tallest: 128, pad: w => w < 500 ? 16 : 24}, first);
  if (first) $('h1', p).focus({preventScroll: true});
  sharpen(p);
}

/* ---------- a chat ---------- */
function paintChat(first) {
  const d = D(), c = d.chats.find(x => x.id === push.chat), p = $('#v-chat');
  if (!c) { if (!first) closeOne('chat'); return; }
  const alum = d.role === 'alum', teacher = d.role === 'teacher', a = alumOf(d, c.alum), who = alum ? c.studentName : c.alumName, F = who.split(' ')[0], open = c.status === 'open' && d.site.chats;
  if (first || talk?.id !== c.id) {
    talk?.stop();
    talk = {id: c.id, msgs: null, shown: new Set(), state: ''};
    talk.stop = db.list(`chats/${c.id}/messages`, {}, l => { if (talk?.id === c.id) { talk.msgs = l; bubbles(); } }, () => {}, {by: 'at', latest: 200});
    p.innerHTML = `<div class="pbar"><button type="button" class="icon-btn" data-back aria-label="Back">${icon('back')}</button>${teacher ? `<span class="ch-who"><span><b>${esc(c.studentName)} and ${esc(c.alumName)}</b><small>You're reading as a teacher</small></span></span>` : `<${alum ? 'span' : `button type="button" data-alum="${esc(c.alum)}"`} class="ch-who">${alum ? kidFace(who, 'sm') : face(a || {first: F}, 'sm')}<span><b>${esc(who)}</b><small>${alum ? `${cap(YEAR[c.studentGrade])} at North` : a ? 'Class of ' + a.cls : 'Alum'}</small></span></${alum ? 'span' : 'button'}><button type="button" class="icon-btn" data-do="chatMenu" aria-label="Chat options">${icon('dots')}</button>`}</div>
      <div class="ch-scroll"><p class="ch-safe">${teacher ? 'Neither of them can delete or change anything here.' : `You and ${esc(F)} both said yes, so this chat is open. Teachers can read it, and phone numbers, emails, links and social handles are blocked.`}</p><div class="ch-msgs" aria-live="polite"></div></div><div data-foot></div>`;
  }
  const state = `${c.status}|${d.site.chats}`;
  if (talk.state !== state) {
    talk.state = state;
    const foot = $('[data-foot]', p);
    foot.innerHTML = teacher ? `<div class="composer one"><button type="button" class="btn ghost" data-do="${c.status === 'stopped' ? 'allowChat' : 'stopChat'}" data-id="${esc(c.id)}"${['open', 'stopped', 'asked'].includes(c.status) ? '' : ' disabled'}>${c.status === 'stopped' ? 'Let it go on' : ['open', 'asked'].includes(c.status) ? 'Stop this chat' : 'This chat has ended'}</button></div>`
      : open ? `<form class="composer" data-chatform>${alum ? '' : CARE.typing}<label class="sr" for="ch-in">Message ${esc(F)}</label><input id="ch-in" autocomplete="off" placeholder="Message ${esc(F)}" maxlength="500" enterkeyhint="send"><button type="submit" class="send" aria-label="Send" disabled>${icon('send')}</button><p class="ch-warn" role="alert" hidden></p></form>`
      : `<div class="composer one"><p class="wait">${c.status === 'stopped' ? 'A teacher stopped this chat. Talk to them if you have questions.' : c.status === 'open' ? 'Chats are turned off right now.' : c.endedBy === d.user.uid ? 'You left this chat.' : 'This chat has ended.'}</p></div>`;
  }
  bubbles();
}
function bubbles() {
  const d = D(), c = d.chats.find(x => x.id === talk?.id), box = $('#v-chat .ch-msgs'), sc = $('#v-chat .ch-scroll');
  if (!c || !box || !talk.msgs) return;
  const teacher = d.role === 'teacher', mine = teacher ? c.alum : d.user.uid, near = sc.scrollHeight - sc.scrollTop - sc.clientHeight < 120, firstTime = !talk.shown.size;
  let day = '';
  const heed = D().role === 'teacher' ? null : talk.msgs.findLast(m => m.by === c.student && !m.hidden && sounds(m.text));
  const h = talk.msgs.map(m => {
    const k = new Date(m.at).toDateString(), sep = k !== day ? `<p class="ch-day">${esc(said(m.at).match(/minutes|now/) ? 'Today' : said(m.at))}</p>` : '', fresh = !firstTime && !talk.shown.has(m.id);
    day = k; talk.shown.add(m.id);
    return sep + `<div class="bub ${m.by === mine ? 'mine' : 'theirs'}${m.hidden ? ' gone' : ''}${fresh ? ' pop' : ''}">${teacher ? `<b>${esc((m.by === c.student ? c.studentName : c.alumName).split(' ')[0])}</b>` : ''}<p>${m.hidden ? 'A teacher removed this message' : esc(m.text)}</p><time>${esc(clock(m.at))}${teacher && !m.hidden ? ` <button type="button" class="link" data-do="removeMessage" data-id="${esc(m.id)}">Remove</button>` : ''}</time></div>${m === heed ? mine === c.alum ? CARE.alum(esc(c.studentName.split(' ')[0])) : CARE.sent : ''}`;
  }).join('');
  if (talk.html !== h) { talk.html = h; box.innerHTML = h; if (firstTime || near || talk.msgs.at(-1)?.by === mine) sc.scrollTo({top: sc.scrollHeight, behavior: firstTime || calm() ? 'auto' : 'smooth'}); }
  if (!teacher && c.lastBy && c.lastBy !== d.user.uid && document.visibilityState === 'visible' && (c.lastAt || 0) > ((c.student === d.user.uid ? c.seenS : c.seenA) || 0) && talk.readAt !== c.lastAt) { talk.readAt = c.lastAt; A.read(c).catch(() => {}); }
}
document.addEventListener('visibilitychange', changed);

/* ---------- pennant walls ---------- */
const WALL = {};
function hang(key, host, items, opt = {}, again) {
  if (!host || !window.FeltWall) return;
  let w = WALL[key];
  if (!w) { const el = Object.assign(document.createElement('div'), {className: 'felt'}); host.append(el); w = WALL[key] = window.FeltWall.make(el, {calm, onPick: name => { if (D().role === 'student' && name !== 'Newton North') find(name); }, ...opt}); w.el = el; }
  else if (w.el.parentNode !== host) host.append(w.el);
  w.set(items);
  if (again) w.replay();
}
let homeWall = '';
function hangHome() {
  const l = places(D()), k = l.join();
  if (WALL.home && homeWall === k) return;
  homeWall = k;
  hang('home', $('#home-wall'), l.length ? l.map(name => ({name})) : [{name: 'Newton North'}], {region: () => $('#home-region'), limit: w => w < 600 ? 9 : w < 900 ? 18 : 99, tallest: 96});
}
const hangIn = () => requestAnimationFrame(() => hang('in', $('#in-wall'), ['Newton North', 'Boston College', 'MIT', 'UMass Amherst', 'Northeastern University', 'Howard University', 'Union apprenticeship', 'Boston University', 'Army ROTC'].filter(n => window.FeltWall.names.includes(n)).map(name => ({name, big: name === 'Newton North' ? 1.2 : 1})), {region: () => $('#in-region'), limit: w => w < 600 ? 6 : 9, tallest: 120, onPick: () => {}}, true));

/* ---------- signing in ---------- */
function signInScreen() {
  $('#in-box').innerHTML = PRACTICE ? `<h1>Come on in</h1><p class="lede">This is a practice version. Everyone here is made up, and nothing leaves this browser.</p>
      <div class="group">${[['jordan', 'Jordan Lee', 'Junior at North'], ['maya-okafor', 'Maya Okafor', 'Alum, class of 2023'], ['alvarez', 'Ms. Alvarez', 'Teacher']].map(([id, n, s]) => `<button type="button" class="set" data-do="be" data-id="${id}"><span><b>${n}</b><small>${s}</small></span>${icon('next')}</button>`).join('')}<button type="button" class="set" data-do="someoneNew"><span><b>Someone new</b><small>Try signing up as a student or an alum</small></span>${icon('next')}</button></div>
      <p class="fine">Open a second tab and pick someone else, and they really talk to each other. Or <a href="show.html">see all three at once</a>. The real version uses Google sign-in, and this is <a href="privacy.html">what it would keep</a>.</p>`
    : `<h1>Come on in</h1><p class="lede">The alumni network for Newton North.</p><button type="button" class="btn light big google" data-do="google"><svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>Continue with Google</button><p class="fine">Students use their school account. Alumni use any Google account, and a teacher checks every page. Teachers get in once another teacher adds them. <a href="privacy.html">What Northbound keeps</a></p>`;
}
/* the strip that says this isn't real */
function bar() {
  const d = D(), on = PRACTICE && !framed && d.stage !== 'out' && d.stage !== 'start';
  $('#prac').hidden = !on;
  html.classList.toggle('practice', on);
  if (on) $('#prac-who').textContent = (d.user?.name || '').split(' ').slice(0, d.role === 'teacher' ? 2 : 1).join(' ');
}

/* ---------- between signing in and getting in ---------- */
let noteHTML = '';
function note() {
  const d = D(), p = d.page, out = '<button type="button" class="btn text" data-do="signOut">Sign out</button>';
  const h = d.stage === 'off' ? `<h1>Account paused</h1><p class="lede">A teacher paused this account. Talk to them at school if you think that was a mistake.</p><div class="btns">${out}<button type="button" class="btn text" data-do="leave">Delete my account</button></div>`
    : d.stage === 'closed' ? `<h1>Sign-ups are closed</h1><p class="lede">The teachers who run Northbound aren't adding new alumni right now. Check back soon.</p><div class="btns">${out}</div>`
    : p?.state === 'no' ? `<h1>One more thing</h1><p class="lede">A teacher looked at your page and needs something before students can see it.</p>${d.acct?.why ? `<div class="reply"><p class="reply-who">Their note</p><p>${esc(d.acct.why)}</p></div>` : ''}<div class="btns"><button type="button" class="btn dark big" data-do="editPage">Change your page</button>${out}</div>`
    : p ? `<h1>You're in the book</h1><p class="lede">A teacher checks every page before students can see it. This screen changes by itself when they say yes.</p><div class="btns"><button type="button" class="btn ghost big" data-do="editPage">Change something</button>${out}</div>` : '';
  if (h === noteHTML) return;
  noteHTML = h;
  $('#note').innerHTML = `<div>${h}</div>${p && d.stage === 'waiting' ? `<aside class="j-prev">${pageCard(p)}</aside>` : ''}`;
  sharpen($('#note'));
}
let su = null;
function setup() {
  const d = D(), n = (d.user.name || '').split(' '), a = d.acct;
  su = {first: a?.first || n[0] || '', last: a?.last || n.slice(1).join(' '), grade: a?.grade || 0, clubs: [...(a?.clubs || [])], fields: [...(a?.fields || [])]};
  $('#su').innerHTML = `<div class="su-top">${a ? `<button class="icon-btn" type="button" data-do="setupBack" aria-label="Back">${icon('back')}</button>` : ''}${LOGO}</div>
    <h1>What are you into?</h1><p class="lede">We show you alumni who did the same things. You can change this anytime.</p>
    <div class="two"><div class="field"><label for="su-first">First name</label><input id="su-first" value="${esc(su.first)}" maxlength="40" autocomplete="given-name"></div><div class="field"><label for="su-last">Last name</label><input id="su-last" value="${esc(su.last)}" maxlength="40" autocomplete="family-name"><p class="hint">Alumni only see its first letter.</p></div></div>
    <h2 class="grp">Your grade</h2><div class="chips" data-set="grade">${[9, 10, 11, 12].map(g => chip('data-grade', g, g + 'th', su.grade === g, false)).join('')}</div>
    <h2 class="grp">Sports and clubs</h2><div class="chips">${clubChips(su.clubs)}</div>
    <h2 class="grp">Career ideas</h2><div class="chips">${fieldChips(su.fields)}</div>`;
  $('#su-go').textContent = a ? 'Save' : 'Show alumni';
  $('#s-setup .scroll-y').scrollTop = 0;
  syncSetup();
}
function syncSetup() { su.first = $('#su-first').value.trim(); su.last = $('#su-last').value.trim(); $('#su-go').disabled = !su.first || !su.grade; $('#su-hint').textContent = !su.first ? 'Add your first name' : !su.grade ? 'Pick your grade' : ''; }
const flipIn = (l, v) => { const i = l.indexOf(v); i < 0 ? l.push(v) : l.splice(i, 1); };

/* ---------- alum sign-up, and changing a page later ---------- */
let form = null;
function join() {
  const d = D();
  form = joinForm($('#s-join'), {start: d.page ? fromPage(d.page, d.acct) : handed() || {first: (d.user.name || '').split(' ')[0], last: (d.user.name || '').split(' ').slice(1).join(' ')}, editing: !!d.page, live: !!d.page?.live, email: d.user.email, site: d.site,
    close: () => { if (ui.edit) { ui.edit = ''; changed(); } else DO.signOut(); },
    async send(page, more) {
      if (d.page?.live) await A.sendEdit(page, more.photo); else await A.join(page, more);
      bigOf.set(d.user.uid, null);
      try { sessionStorage.removeItem('nb-join'); } catch (e) {}
      const live = d.page?.live;
      ui.edit = ''; changed();
      if (live) doneBox('Sent to a teacher', 'Students see your old page until they say yes.');
    }});
}
/* a senior's own link carries their name, class and clubs over to a personal account */
function handed() { try { const v = sessionStorage.getItem('nb-join'); return v ? JSON.parse(decodeURIComponent(escape(atob(v)))) : null; } catch (e) { return null; } }
if (location.hash.startsWith('#join=')) { try { sessionStorage.setItem('nb-join', location.hash.slice(6)); } catch (e) {} history.replaceState(null, '', location.pathname + location.search); }

/* ---------- what every button does ---------- */
const byId = (list, id) => D()[list].find(x => x.id === id);
function find(q) { ui.q = q; ui.field = ''; if (ui.tab !== 'alumni') tab('alumni'); $('#q').value = q; $('#q-x').hidden = !q; paintTab('alumni'); $('#v-alumni').scrollTop = 0; }
const run = (btn, what, then) => busy(btn, what).then(ok => { if (ok) then?.(); return ok; });
/* a sheet with a box to write in. The send button waits until there's enough. */
function writeSheet({title, face: pic, intro = '', label, hint = '', value = '', min = 2, max = 600, rows = 5, place = '', send, go, after = '', fine = '', heed}) {
  sheet({title, face: pic, body: `${intro}<div class="field"><label for="w-in">${esc(label)}</label><textarea id="w-in" rows="${rows}" maxlength="${max}" placeholder="${esc(place)}" autofocus>${esc(value)}</textarea><p class="hint" id="w-hint"></p><p class="err" id="w-err" role="alert" hidden></p></div>${heed ? CARE.typing : ''}${after}${fine ? `<p class="fine">${fine}</p>` : ''}`, foot: `<button class="btn text" type="button" data-shut>Cancel</button><button class="btn dark big" type="button" id="w-go">${esc(send)}</button>`,
    ready(p) {
      const t = $('#w-in', p), b = $('#w-go', p), sync = () => { const n = t.value.trim().length, w = notAllowed(t.value); b.disabled = n < min || !!w; $('#w-hint', p).textContent = n < min ? hint : `${t.value.length} of ${max}`; err(p, w ? `${w} can't be sent here.` : ''); heedIn(p, t.value); };
      t.addEventListener('input', sync); sync();
      if (value) t.setSelectionRange(value.length, value.length);
      b.addEventListener('click', () => busy(b, () => go(t.value, p), m => err(p, m)));
    }});
}
/* who to call shows up while a student is still typing */
const calmBox = (title, text, more = CARE.sent) => sheet({title, body: `<p class="lede">${esc(text)}</p>${more}`, foot: '<span></span><button class="btn dark big" type="button" data-shut>Done</button>'});
const heedIn = (p, t) => { const e = $('[data-care]', p); if (e && e.hidden === sounds(t)) { e.hidden = !e.hidden; if (!e.hidden) e.scrollIntoView({block: 'nearest', behavior: calm() ? 'auto' : 'smooth'}); } };
const err = (p, m) => { const e = $('#w-err', p); e.textContent = m; e.hidden = !m; if (m) e.scrollIntoView({block: 'nearest'}); };
const DO = {
  /* practice */
  be: (b, id) => db.signIn(id),
  switchPerson: () => db.signOut(),
  someoneNew() {
    sheet({title: 'Someone new', body: `<div class="field"><label for="n-name">A made-up name</label><input id="n-name" value="Casey Morgan" maxlength="40"></div><div class="field"><span class="lab">Sign up as</span><div class="opts" role="group" aria-label="Sign up as"><label class="opt sel"><input type="radio" name="n-k" value="s" checked><span class="oi">${icon('school')}</span><span><b>A student</b><small>In the real version, you'd use your school account</small></span></label><label class="opt"><input type="radio" name="n-k" value="a"><span class="oi">${icon('mail')}</span><span><b>An alum</b><small>In the real version, any Google account works</small></span></label></div></div>`, foot: '<button class="btn text" type="button" data-shut>Cancel</button><button class="btn dark big" type="button" id="n-go">Start</button>',
      ready: p => $('#n-go', p).addEventListener('click', () => { const who = prac.makePerson($('#n-name', p).value.trim() || 'Casey Morgan', $('[name=n-k]:checked', p).value === 's'); shut(() => db.signIn(who.uid)); })});
  },
  async startOver() { if (await sure('Start over?', 'This clears everything you tried in practice mode, in every tab.', 'Start over')) { db.startOver(); location.reload(); } },
  google: b => busy(b, () => db.signIn(TEST ? JSON.parse(params.get('who')) : undefined).catch(e => { if (!/popup-closed|cancelled-popup/.test(e.code || '')) throw e; }), m => sheet({title: "That didn't work", body: `<p class="lede">${esc(m)}</p><p class="fine">If Google says your school hasn't approved Northbound, the school's IT office has to allow it first.</p>`, foot: '<span></span><button class="btn dark big" type="button" data-shut>OK</button>'})),
  signOut: () => { ui.edit = ''; shut(); db.signOut(); },
  async leave() {
    const off = D().stage === 'off';
    if (!await sure('Delete your account?', off ? 'Your sign-in is closed right now, and a teacher erases the rest.' : `Your ${D().role === 'alum' ? 'page' : 'profile'} goes away right now, and a teacher erases your requests, chats and ${D().role === 'alum' ? 'answers' : 'questions'}. This can't be undone.`, 'Delete it')) return;
    try { await A.leave(); toast('Your account is closed.'); } catch (e) { console.warn(e); toast("That didn't go through. Try again in a moment."); }
  },
  teachersSee() {
    const kid = D().role === 'student', l = kid ? ['Every request you send, and the reply', 'Every chat message, even after you leave a chat', 'Who asked each question on the board', 'Your name, grade and school email', 'Right away, if something you send sounds like you could get hurt'] : ['Every request and what you replied', 'Every chat message, even after you leave a chat', 'Everything on your page, before students do', 'Your email address, which students never see'];
    sheet({title: 'What teachers see', body: `<ul class="cd-points">${l.map(x => `<li>${x}</li>`).join('')}</ul><p class="fine">They can't see what you search for or whose pages you open. Northbound doesn't keep that. <a href="privacy.html" target="_blank">Everything it does keep</a></p>`, foot: '<span></span><button class="btn dark big" type="button" data-shut>OK</button>'});
  },
  report(b) {
    const {kind, ref = ''} = b.dataset;
    writeSheet({title: 'Tell a teacher', label: 'What happened?', place: 'A sentence or two is enough.', min: 3, max: 500, send: 'Send', heed: D().role === 'student', intro: `<p class="lede">${CARE.report.intro}</p>`, fine: "If someone is in danger, call 911 or go to an adult you trust. Don't wait for an answer here.", go: async t => { await A.report(kind, ref, t); (PRACTICE ? calmBox : doneBox)(...CARE.report.done(kind), ''); }});
    /* a report may need to quote a number or a name that isn't allowed anywhere else */
    const t = $('#w-in'), g = $('#w-go'); t.addEventListener('input', () => { g.disabled = t.value.trim().length < 3; err($('#sheet'), ''); });
  },

  /* students */
  find: () => { tab('alumni'); setTimeout(() => $('#q')?.focus(), calm() ? 0 : 260); },
  unfind: () => { find(''); $('#q').focus(); },
  ask(b, id) {
    const d = D(), a = alumOf(d, id), kinds = kindsOn(d.site).filter(o => o !== 'chat' && a.open.includes(o));
    if (!kinds.length) return DO.invite(b, id);
    const st = {type: kinds[0], topic: b.dataset.topic || '', free: []}, F = a.first;
    sheet({title: 'Ask ' + F, face: face(a, 'sm'), body: `<fieldset><legend>What kind of help?</legend><div class="opts">${kinds.map((o, i) => opt('ask-k', o, [OPEN[o].label, OPEN[o].desc], !i)).join('')}</div></fieldset>
      <h3>Topic</h3><div class="chips" data-topics>${a.ask.map(t => chip('data-t', t, t, t === st.topic)).join('')}</div><div data-times hidden><h3>When are you free?</h3><div class="chips">${TIMES.map(t => chip('data-w', t, t)).join('')}</div></div>
      <div class="lab-row"><label for="w-in">Your message</label><button type="button" class="link" data-start>Use starter</button></div><textarea id="w-in" rows="5" maxlength="600" placeholder="Say who you are and what you'd like to know."></textarea><p class="hint" id="w-hint"></p><p class="err" id="w-err" role="alert" hidden></p>${CARE.typing}
      <p class="fine">${esc(F)} sees "${esc(d.acct.first)} ${esc((d.acct.last || '')[0] || '')}.", your grade and your clubs. Teachers can read every request.</p>`, foot: `<span class="fine">Usually replies ${esc(a.reply)}</span><button type="button" class="btn dark big" id="w-go">Send to ${esc(F)}</button>`,
      ready(p) {
        const t = $('#w-in', p), go = $('#w-go', p), sync = () => { const n = t.value.trim().length, w = notAllowed(t.value); go.disabled = n < 15 || !!w; $('#w-hint', p).textContent = n < 15 ? 'Write at least a sentence.' : `${n} of 600`; err(p, w ? `${w} can't be sent here.` : ''); heedIn(p, t.value); $('[data-times]', p).hidden = st.type !== 'call'; $$('.opt', p).forEach(o => o.classList.toggle('sel', $('input', o).checked)); $$('[data-t]', p).forEach(x => x.setAttribute('aria-pressed', x.dataset.t === st.topic)); $$('[data-w]', p).forEach(x => x.setAttribute('aria-pressed', st.free.includes(x.dataset.w))); };
        p.oninput = e => { if (e.target.name === 'ask-k') st.type = e.target.value; sync(); };
        $('.dlg-body', p).addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; if (x.dataset.t) st.topic = st.topic === x.dataset.t ? '' : x.dataset.t; if (x.dataset.w) flipIn(st.free, x.dataset.w); if ('start' in x.dataset) { t.value = opener(d.acct, a, st.topic); t.focus(); } sync(); });
        go.addEventListener('click', () => busy(go, async () => { await A.ask(a, {...st, msg: t.value, free: st.type === 'call' ? st.free : []}); p.oninput = null; (sounds(t.value) ? calmBox : doneBox)('Sent to ' + F, `${F} usually replies ${a.reply}. The answer shows up in your Inbox.`); }, m => err(p, m)));
        sync();
      }});
  },
  takeBack: async (b, id) => { if (await sure('Take it back?', "It stays on record for teachers, but it won't wait for an answer anymore.", 'Take it back')) run(null, () => A.takeBack(byId('requests', id))); },
  thank: (b, id) => run(b, () => A.thank(alumOf(D(), id)), () => { confetti(b); toast(`${alumOf(D(), id).first} sees one more thank-you.`); }),
  invite(b, id) { const a = alumOf(D(), id); run(b, () => A.invite({alum: a}), () => toast(`Asked. The chat opens when ${a.first} says yes.`)); },
  same: (b, id) => run(b, () => A.same(byId('questions', id))),
  post() {
    writeSheet({title: 'Ask everyone', label: 'Your question', place: 'e.g. Is it worth taking AP Physics if I want to do engineering?', hint: 'At least a few words.', min: 10, max: 280, rows: 4, send: 'Post it', heed: true, intro: `<p class="lede">Alumni see "A ${YEAR[D().acct.grade]} asked", never your name. Teachers can see who asked${D().site.checkQuestions ? ', and check every question first' : ''}.</p>`,
      after: `<div class="field"><label for="p-topic">Topic</label><select id="p-topic">${QA_TOPICS.map(t => `<option>${esc(t)}</option>`).join('')}</select></div>`, go: async (t, p) => { if (!await A.post(t, $('#p-topic', p).value)) return calmBox(...CARE.board); D().site.checkQuestions ? doneBox('Sent to a teacher', 'It goes on the board once they check it. You can see it on your Q&A tab until then.') : shut(() => toast("It's on the board.")); }});
  },
  opp(b, id) {
    const d = D(), o = byId('opps', id), a = alumOf(d, o.by), mine = o.by === d.user.uid, done = d.requests.some(r => r.opp === id && r.status !== 'canceled');
    const facts = `<div class="ofacts"><p>${icon('brief')}${esc(OTYPE[o.type])}, ${esc(o.pay.toLowerCase())}</p><p>${icon('pin')}${esc(o.org)}</p><p>${icon('clock')}${esc(o.when)}</p><p>${icon('school')}${esc(o.grades)}</p></div>`;
    if (mine) return sheet({title: o.title, body: `<p>${esc(o.desc)}</p>${facts}`, foot: `${['ok', 'waiting'].includes(o.state) ? '<button class="btn text" type="button" data-end>Take it down</button>' : '<span></span>'}<button class="btn dark big" type="button" data-shut>Done</button>`, ready: p => $('[data-end]', p)?.addEventListener('click', e => run(e.target, () => A.setOpp(o, 'closed'), () => shut()))});
    if (done || !a || a.state === 'paused') return sheet({title: o.title, body: `<p>${esc(o.desc)}</p>${facts}`, foot: `<span class="fine">${done ? 'You applied. Check your Inbox for the answer.' : `${esc(o.byName)} is taking a break right now.`}</span><button class="btn dark big" type="button" data-shut>Done</button>`});
    writeSheet({title: o.title, label: `Why you?`, place: 'Two or three honest sentences.', hint: 'Write at least a sentence.', min: 15, max: 600, send: 'Apply', heed: true, intro: `<p>${esc(o.desc)}</p>${facts}`, fine: `${esc(a.first)} gets this with your first name, grade and clubs.`, go: async t => { await A.ask(a, {opp: o, msg: t}); (sounds(t) ? calmBox : doneBox)('Sent to ' + a.first, 'The answer shows up in your Inbox.'); }});
    $('#sheet-t').focus({preventScroll: true});
    $('#sheet .dlg-body').scrollTop = 0;
  },
  event(b, id) {
    const d = D(), e = byId('events', id), on = d.going.some(g => g.event === id), sp = e.speakers.map(x => alumOf(d, x)).filter(Boolean);
    sheet({title: e.title, body: `<div class="ev-info"><p>${icon('cal')}${esc(soon(e.when))}, ${esc(clock(e.when))}${e.end ? ' to ' + esc(e.end) : ''}</p><p>${icon('pin')}${esc(e.place)}</p></div><p>${esc(e.desc)}</p>${sp.length ? `<h3>Speaking</h3><div class="list">${sp.map(a => `<div class="row">${face(a, 'sm')}<span class="row-main"><span class="row-name">${esc(a.first)} ${esc(a.last)} ${yr(a.cls)}</span><span class="row-meta">${esc(a.now)}</span></span></div>`).join('')}</div>` : ''}`, foot: d.role === 'student' ? `<span class="fine">${on ? "You're going" : ''}</span><button class="btn ${on ? 'ghost' : 'dark'} big" type="button" data-on>${on ? "Can't make it" : "I'm going"}</button>` : '<span></span><button class="btn dark big" type="button" data-shut>Done</button>', ready: p => $('[data-on]', p)?.addEventListener('click', x => run(x.target, () => A.going(e, !on), () => shut(() => toast(on ? 'Got it. Maybe next time.' : `See you ${when(e.when)}.`))))});
  },
  interests: () => { ui.edit = 'setup'; changed(); },
  setupBack: () => { ui.edit = ''; changed(); },
  graduate() {
    const a = D().acct, y = new Date().getFullYear() + (new Date().getMonth() >= 6 ? 1 : 0), link = location.origin + location.pathname + '#join=' + btoa(unescape(encodeURIComponent(JSON.stringify({first: a.first, last: a.last, year: String(y), clubs: a.clubs}))));
    sheet({title: 'After graduation', body: `<p class="lede">School accounts close after you leave, so your alum page uses a personal Google account.</p><ol class="how"><li>Copy this link and send it to your personal email.</li><li>Open it this summer and sign in with that account.</li><li>Your name, class and clubs are already filled in.</li></ol><p class="fine">Your chats stay with your school account.</p>`, foot: '<button class="btn text" type="button" data-shut>Close</button><button class="btn dark big" type="button" data-copy>Copy my link</button>', ready: p => $('[data-copy]', p).addEventListener('click', () => navigator.clipboard.writeText(link).then(() => shut(() => toast('Copied. Now email it to yourself.')), () => toast("Your browser didn't let me copy it.")))});
  },

  /* alumni */
  reply(b, id) {
    const r = byId('requests', id), F = r.fromName.split(' ')[0];
    writeSheet({title: 'Reply to ' + F, face: kidFace(r.fromName, 'sm'), label: 'Your reply', place: 'Answer the way you wish someone had answered you.', max: 1500, rows: 7, send: 'Send', intro: `<div class="reply"><p class="reply-who">${esc(F)} asked</p><p>${esc(r.msg)}</p></div>`, fine: 'You can reply once. To keep talking, invite them to chat.', go: async t => {
      await A.reply(r, t);
      const c = D().chats.find(x => x.student === r.from), p = doneBox('Sent to ' + F, 'They see it right away.', !c && D().site.chats ? `<button type="button" class="btn text" data-keep>Invite to chat</button>` : '');
      $('[data-keep]', p)?.addEventListener('click', () => shut(() => DO.inviteKid(null, id)));
    }});
  },
  offer(b, id) {
    const r = byId('requests', id), F = r.fromName.split(' ')[0], d = new Date(Date.now() + 2 * DAY), pad = n => String(n).padStart(2, '0');
    sheet({title: 'Offer a time', face: kidFace(r.fromName, 'sm'), body: `<p class="lede">${r.free?.length ? `${esc(F)} is free ${esc(and(r.free.map(lower)))}.` : `Pick 15 minutes that work for you.`}</p><div class="two"><div class="field"><label for="o-d">Day</label><input id="o-d" type="date" value="${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}"></div><div class="field"><label for="o-t">Time</label><input id="o-t" type="time" value="16:00" step="900"></div></div><p class="err" id="w-err" role="alert" hidden></p><p class="fine">A teacher makes the video link and you both get it here. Nobody shares a phone number.</p>`, foot: '<button class="btn text" type="button" data-shut>Cancel</button><button class="btn dark big" type="button" id="w-go">Offer it</button>',
      ready: p => $('#w-go', p).addEventListener('click', e => busy(e.currentTarget, async () => { await A.offer(r, new Date($('#o-d', p).value + 'T' + $('#o-t', p).value).getTime()); shut(() => toast('A teacher sets up the link next.')); }, m => err(p, m)))});
  },
  notNow: async (b, id) => { const r = byId('requests', id), F = r.fromName.split(' ')[0]; if (await sure('Not this time?', `${F} gets a kind note that says you can't take this one, and to try someone else.`, 'Send it')) run(null, () => A.notNow(r)); },
  inviteKid(b, id) { const r = byId('requests', id); run(b, () => A.invite({request: r}), () => toast(`Asked. The chat opens when ${r.fromName.split(' ')[0]} says yes.`)); },
  answer(b, id) { const q = byId('questions', id); writeSheet({title: 'Answer', label: 'Your answer', place: 'What do you wish someone had told you?', max: 900, rows: 7, send: 'Post it', intro: `<div class="reply"><p class="reply-who">A ${YEAR[q.grade]} asked</p><p>${esc(q.text)}</p></div>`, fine: 'Every student can read it, with your name.', go: async t => { await A.answer(q, t); shut(() => toast("It's on the board.")); }}); },
  postOpp() {
    sheet({title: 'New post', body: `<p class="lede">A teacher checks it before students see it.</p><div class="field"><label for="p-title">Title</label><input id="p-title" maxlength="80" placeholder="e.g. Summer design intern" autofocus></div><div class="two"><div class="field"><label for="p-type">Type</label><select id="p-type">${Object.entries(OTYPE).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></div><div class="field"><label for="p-pay">Pay</label><select id="p-pay"><option>Paid</option><option>Stipend</option><option>Unpaid</option></select></div></div><div class="field"><label for="p-org">Where</label><input id="p-org" maxlength="80" placeholder="e.g. Design studio in Cambridge"></div><div class="two"><div class="field"><label for="p-when">When</label><input id="p-when" maxlength="60" placeholder="e.g. Two weeks in July"></div><div class="field"><label for="p-grades">Who can apply</label><select id="p-grades"><option>Any grade</option><option>10th to 12th grade</option><option>11th and 12th grade</option><option>Seniors only</option></select></div></div><div class="field"><label for="w-in">What they'll do</label><textarea id="w-in" rows="4" maxlength="700" placeholder="A few sentences about the work, the hours and who would love it."></textarea><p class="err" id="w-err" role="alert" hidden></p></div>`, foot: '<button class="btn text" type="button" data-shut>Cancel</button><button class="btn dark big" type="button" id="w-go" disabled>Send to a teacher</button>',
      ready(p) { const v = id => $('#' + id, p).value.trim(), go = $('#w-go', p), sync = () => { const w = notAllowed(v('w-in')); go.disabled = v('p-title').length < 4 || v('p-org').length < 3 || v('p-when').length < 2 || v('w-in').length < 30 || !!w; err(p, w ? `${w} can't be posted here.` : ''); }; $('.dlg-body', p).addEventListener('input', sync); go.addEventListener('click', () => busy(go, async () => { await A.postOpp({title: v('p-title'), type: v('p-type'), pay: v('p-pay'), org: v('p-org'), when: v('p-when'), grades: v('p-grades'), desc: v('w-in')}); doneBox('Sent to a teacher', 'It goes live once they check it.'); }, m => err(p, m))); }});
  },
  unbreak: b => run(b, () => A.takeBreak(false), () => toast('Welcome back. Students can write to you again.')),
  seeMe: () => slide('alum', D().user.uid),
  editPage: () => { ui.edit = 'join'; changed(); },
  dropEdit: b => run(b, () => A.dropEdit()),
  openTo() {
    const pg = D().page, kinds = kindsOn(D().site), keep = pg.open.filter(o => !kinds.includes(o)), st = {open: [...pg.open], cap: pg.cap, reply: pg.reply};
    sheet({title: "What you're open to", body: `<div class="opts">${kinds.map(o => opt('o-' + o, o, [OPEN[o].join, OPEN[o].jdesc], st.open.includes(o), 'checkbox')).join('')}</div>${D().site.calls ? '' : '<p class="hint">Calls and visits are off right now.</p>'}<p class="err" id="w-err" role="alert" hidden></p><h3>Monthly requests</h3><div class="chips">${CAPS.map(([v, l]) => chip('data-cap', v, l, st.cap === v, false)).join('')}</div><h3>You usually reply</h3><div class="chips">${REPLY.map(l => chip('data-reply', l, l, st.reply === l, false)).join('')}</div>`, foot: '<button class="btn text" type="button" data-shut>Cancel</button><button class="btn dark big" type="button" id="w-go">Save</button>',
      ready(p) { const go = $('#w-go', p), sync = () => { const on = $$('.opt input:checked', p).map(i => i.value); st.open = [...on, ...keep]; $$('.opt', p).forEach(o => o.classList.toggle('sel', $('input', o).checked)); go.disabled = !on.length; err(p, on.length ? '' : 'Pick at least one, or take a break instead.'); }; $('.dlg-body', p).addEventListener('change', sync); $('.dlg-body', p).addEventListener('click', e => { const c = e.target.closest('[data-cap]'), r = e.target.closest('[data-reply]'); if (c) st.cap = +c.dataset.cap; if (r) st.reply = r.dataset.reply; $$('[data-cap]', p).forEach(x => x.setAttribute('aria-pressed', +x.dataset.cap === st.cap)); $$('[data-reply]', p).forEach(x => x.setAttribute('aria-pressed', x.dataset.reply === st.reply)); }); go.addEventListener('click', () => busy(go, async () => { await A.openTo(st); shut(() => toast('Saved.')); }, m => err(p, m))); }});
  },
  mailMe() { sheet({title: 'Email me', body: `<div class="opts">${[...NOTIFY, ['none', 'Never']].map(([v, l]) => `<label class="opt${D().acct.notify === v ? ' sel' : ''}"><input type="radio" name="mail" value="${v}"${D().acct.notify === v ? ' checked' : ''}><span><b>${l}</b><small>${{each: 'As soon as a student writes', weekly: 'One email with everything that waits', none: 'You check Northbound yourself'}[v]}</small></span></label>`).join('')}</div>${config.emails ? '' : '<p class="fine">Emails aren\'t switched on yet. Your choice is saved for when they are.</p>'}`, foot: '<span></span><button class="btn dark big" type="button" data-shut>Done</button>', ready: p => $('.opts', p).addEventListener('change', e => { $$('.opt', p).forEach(o => o.classList.toggle('sel', $('input', o).checked)); run(null, () => A.notify(e.target.value)); })}); },

  /* chats */
  accept: (b, id) => { const c = byId('chats', id); run(b, () => A.accept(c), () => slide('chat', id)); },
  refuse: async (b, id) => { const c = byId('chats', id), mine = c.by === D().user.uid; if (mine || await sure('No thanks?', "They only see that the chat didn't open. You can still ask them to chat later.", 'No thanks', 'Go back')) run(b, () => A.refuse(c)); },
  chatMenu() {
    const c = byId('chats', push.chat), F = (D().role === 'alum' ? c.studentName : c.alumName).split(' ')[0];
    sheet({title: 'This chat', body: `<div class="group"><button type="button" class="set" data-do="report" data-kind="chat" data-ref="${esc(c.id)}"><span><b>Tell a teacher</b><small>${esc(F)} never finds out it was you</small></span>${icon('next')}</button>${c.status === 'open' ? `<button type="button" class="set" data-do="leaveChat" data-id="${esc(c.id)}"><span><b>Leave chat</b><small>Only you can start it again</small></span>${icon('next')}</button>` : ''}</div>`});
  },
  leaveChat: async (b, id) => { if (await sure('Leave this chat?', 'Nobody can write in it after that. Teachers can still read it.', 'Leave')) run(null, () => A.leaveChat(byId('chats', id)), () => back()); },

  /* teachers */
  okPage: (b, id) => { const a = alumOf(D(), id); run(b, () => A.okPage(a), () => { shut(); toast(`Students can see ${a.first} now.`); }); },
  checkPage(b, id) {
    const a = alumOf(D(), id), u = byId('users', id);
    sheet({title: `${a.first} ${a.last}`, face: face(a, 'sm'), body: `<dl class="facts-l"><dt>Class</dt><dd>${a.cls}</dd><dt>Now</dt><dd>${esc(a.now)}</dd><dt>Email</dt><dd>${esc(u?.email)}</dd><dt>Google name</dt><dd>${esc(u?.google || 'None')}${u && u.google && !u.google.toLowerCase().includes(a.last.toLowerCase()) ? '<span class="late">. The last name is different</span>' : ''}</dd><dt>Remembered by</dt><dd>${esc(u?.proof || "They didn't say")}</dd><dt>At North</dt><dd>${esc(a.clubs.join(', ') || 'Nothing listed')}</dd><dt>Path</dt><dd>${a.path.map(p => esc([p.w, p.where, p.what].filter(Boolean).join(', '))).join('<br>')}</dd><dt>Open to</dt><dd>${esc(a.open.map(o => OPEN[o].label).join(', '))}</dd>${a.note ? `<dt>Note</dt><dd>${esc(a.note)}</dd>` : ''}</dl>`, foot: `<button type="button" class="btn text" data-do="noPage" data-id="${esc(id)}">Not yet</button><button type="button" class="btn dark big" data-do="okPage" data-id="${esc(id)}">${icon('check')}Approve</button>`});
  },
  noPage(b, id) { const a = alumOf(D(), id); writeSheet({title: 'Not yet', label: `What does ${a.first} need to change?`, place: 'e.g. Which teachers would remember you?', min: 0, max: 300, rows: 3, send: 'Send', fine: 'They see this note, fix their page and send it again. Students never see it.', go: async t => { await A.noPage(a, t); shut(() => toast('Sent back to them.')); }}); },
  okEdit: (b, id) => { const e = byId('edits', id); run(b, () => A.okEdit(e), () => { bigOf.set(id, null); shut(); toast('The new page is live.'); }); },
  checkEdit(b, id) {
    const e = byId('edits', id), a = alumOf(D(), id), rows = [['Name', x => x.first + ' ' + x.last], ['Class', x => x.cls], ['Now', x => x.now], ['Field', x => FIELD[x.field]], ['At North', x => x.clubs.join(', ')], ['Ask about', x => x.ask.join(', ')], ['Path', (x, y) => { const lines = z => z.path.map(p => [p.w, p.where, p.what].filter(Boolean).join(', ')); return lines(x).filter(l => !lines(y).includes(l)).join('; '); }], ['Note', x => x.note], ['Open to', x => x.open.map(o => OPEN[o].label).join(', ')]].filter(([, f]) => String(f(a, e)) !== String(f(e, a)));
    sheet({title: `${e.first}'s changes`, face: face(a, 'sm'), body: `${rows.length ? `<dl class="facts-l">${rows.map(([l, f]) => `<dt>${l}</dt><dd><s>${esc(f(a, e) || 'Nothing')}</s><br>${esc(f(e, a) || 'Nothing')}</dd>`).join('')}</dl>` : ''}${e.photo ? `<h3>New photo</h3><img class="new-photo" src="${esc(e.photo)}" alt="The new photo">` : rows.length ? '' : '<p class="lede">Nothing on the page is different.</p>'}`, foot: `<button type="button" class="btn text" data-do="noEdit" data-id="${esc(id)}">Not yet</button><button type="button" class="btn dark big" data-do="okEdit" data-id="${esc(id)}">${icon('check')}Approve</button>`});
  },
  noEdit(b, id) { const e = byId('edits', id); writeSheet({title: 'Not yet', label: `What should ${e.first} do instead?`, min: 0, max: 300, rows: 3, send: 'Send', fine: 'Their old page stays up.', go: async t => { await A.noEdit(e, t); shut(() => toast('Sent back to them.')); }}); },
  okQuestion: (b, id) => run(b, () => A.okQuestion(byId('questions', id)), () => toast("It's on the board.")),
  noQuestion: (b, id) => run(b, () => A.noQuestion(byId('questions', id)), () => toast('Left off the board. The student can see that.')),
  hideAnswer: async (b, id) => { if (await sure('Remove this answer?', 'Nobody but teachers can see it after that.', 'Remove')) run(null, () => A.hideAnswer(byId('answers', id))); },
  okOpp: (b, id) => run(b, () => A.setOpp(byId('opps', id), 'ok'), () => { shut(); toast('Students can see it now.'); }),
  checkOpp(b, id) { const o = byId('opps', id); sheet({title: o.title, body: `<p>${esc(o.desc)}</p><div class="ofacts"><p>${icon('brief')}${esc(OTYPE[o.type])}, ${esc(o.pay.toLowerCase())}</p><p>${icon('pin')}${esc(o.org)}</p><p>${icon('clock')}${esc(o.when)}</p><p>${icon('school')}${esc(o.grades)}</p><p>${icon('user')}${esc(o.byName)}</p></div>`, foot: `<button type="button" class="btn text" data-no>Don't post it</button><button type="button" class="btn dark big" data-do="okOpp" data-id="${esc(id)}">${icon('check')}Approve</button>`, ready: p => $('[data-no]', p).addEventListener('click', e => run(e.target, () => A.setOpp(o, 'no'), () => shut()))}); },
  book(b, id) {
    const r = byId('requests', id);
    sheet({title: 'Set up the call', body: `<p class="lede">${esc(r.fromName)} and ${esc(r.toName)}, ${esc(callWhen(r.callAt))}.</p><ol class="how"><li>Open meet.google.com and make a meeting for later.</li><li>Paste the link here. Both of them see it right away.</li></ol><div class="field"><label for="b-l">Google Meet link</label><input id="b-l" inputmode="url" placeholder="meet.google.com/abc-defg-hij" autocomplete="off"><p class="err" id="w-err" role="alert" hidden></p></div><p class="fine">Because you made the meeting, you can join or end it anytime.</p>`, foot: `<button type="button" class="btn text" data-no>Close request</button><button type="button" class="btn dark big" id="w-go">Save link</button>`,
      ready(p) { $('#w-go', p).addEventListener('click', e => busy(e.currentTarget, async () => { await A.book(r, $('#b-l', p).value); shut(() => toast('Both of them can see the link.')); }, m => err(p, m))); $('[data-no]', p).addEventListener('click', e => run(e.target, () => A.closeRequest(r), () => shut())); }});
  },
  wouldMail() { toast('Practice only. The real one opens your email.'); },
  seeRequest(b, id) {
    const r = byId('requests', id) || {}, open = ['sent', 'seen', 'time'].includes(r.status);
    if (!r.id) return toast('That request is gone.');
    /* nobody answered for a while: the teacher can write to the alum from their own email, with a note ready */
    const F = r.toName.split(' ')[0], days = Math.floor((Date.now() - r.at) / DAY), to = ['sent', 'seen'].includes(r.status) && days > 3 && D().users.find(u => u.id === r.to)?.email;
    const note = to && `mailto:${to}?subject=${encodeURIComponent('A question is waiting for you on Northbound')}&body=${encodeURIComponent(`Hi ${F},\n\nA student at Newton North asked you something on Northbound ${days} days ago and hasn't heard back. A few sentences is plenty. If you can't, tap "Not this time" and they'll find someone else.\n\nThank you!`)}`;
    sheet({title: `${r.fromName} to ${r.toName.split(' ')[0]}`, body: `<p class="fine" style="margin-top:0">${esc(r.type === 'opp' ? r.oppTitle : OPEN[r.type].label)}${r.topic ? ', ' + esc(lower(r.topic)) : ''}, ${ago(r.at)}</p><p class="req-msg">${esc(r.msg)}</p>${r.reply ? `<div class="reply"><p class="reply-who">${esc(r.toName.split(' ')[0])} replied ${ago(r.replyAt)}</p><p>${esc(r.reply)}</p></div>` : ''}${r.callAt ? `<div class="booked"><b>${esc(callTime(r.callAt))}</b>${r.link ? esc(r.link) : 'No video link yet.'}</div>` : ''}<div class="group" style="margin-top:18px"><button type="button" class="set" data-do="person" data-id="${esc(r.from)}"><span><b>${esc(r.fromName)}</b><small>${cap(YEAR[r.fromGrade])}</small></span>${icon('next')}</button><button type="button" class="set" data-do="person" data-id="${esc(r.to)}"><span><b>${esc(r.toName)}</b><small>Alum</small></span>${icon('next')}</button>${note ? `<${PRACTICE ? 'button type="button" data-do="wouldMail"' : `a href="${esc(note)}"`} class="set"><span><b>Email ${esc(F)}</b><small>Opens your own email, with a note ready</small></span>${icon('next')}</${PRACTICE ? 'button' : 'a'}>` : ''}</div>`, foot: `${open ? '<button type="button" class="btn text" data-no>Close request</button>' : '<span></span>'}<button type="button" class="btn dark big" data-shut>Done</button>`, ready: p => $('[data-no]', p)?.addEventListener('click', e => run(e.target, () => A.closeRequest(r), () => shut()))});
  },
  seeFlag(b, id) { const f = byId('flags', id), d = D(); shut(() => { if (f.kind === 'chat' && d.chats.some(c => c.id === f.ref)) return slide('chat', f.ref); if (f.kind === 'request') return DO.seeRequest(null, f.ref); if (f.kind === 'page' && alumOf(d, f.ref)) return slide('alum', f.ref); const a = d.answers.find(x => x.id === f.ref), q = d.questions.find(x => x.id === (a ? a.q : f.ref)); if (!q) return toast("It isn't there anymore."); sheet({title: 'On the board', body: `<p class="req-topic" style="margin-top:0">${esc(q.text)}</p>${a ? `<div class="reply"><p class="reply-who">${esc(a.name)} answered</p><p>${esc(a.text)}</p></div>` : ''}`, foot: `<button type="button" class="btn text" data-do="${a ? 'hideAnswer' : 'noQuestion'}" data-id="${esc(a ? a.id : q.id)}">Remove it</button><button type="button" class="btn dark big" data-shut>Keep it</button>`}); }); },
  flagDone: (b, id) => run(b, () => A.flagDone(byId('flags', id))),
  person(b, id) {
    const d = D(), u = byId('users', id), a = alumOf(d, id);
    if (!u) return toast('That account is closed.');
    const reqs = d.requests.filter(r => r.from === id || r.to === id).length, chats = d.chats.filter(c => c.student === id || c.alum === id).length;
    sheet({title: `${u.first} ${u.last}`, face: face(a || u, 'sm'), body: `<dl class="facts-l"><dt>Account</dt><dd>${u.role === 'student' ? `Student, ${u.grade}th grade` : `Alum, class of ${a?.cls || '?'}`}</dd><dt>Email</dt><dd>${esc(u.email)}</dd><dt>Google name</dt><dd>${esc(u.google || 'None')}</dd><dt>So far</dt><dd>${count(reqs, 'request')}, ${count(chats, 'chat')}</dd></dl><div class="group">${a?.live ? `<button type="button" class="set" data-alum="${esc(id)}"><span><b>See their page</b></span>${icon('next')}</button>` : ''}<label class="switch"><span><b>Pause account</b><small>They can't see or send anything until you turn this off.</small></span><input type="checkbox" role="switch" data-off${u.off ? ' checked' : ''}><i></i></label><button type="button" class="set" data-do="erase" data-id="${esc(id)}"><span><b>Erase everything</b><small>Their account and all they wrote, for good</small></span>${icon('next')}</button></div>`, foot: '<span></span><button type="button" class="btn dark big" data-shut>Done</button>', ready: p => $('[data-off]', p).addEventListener('change', e => busy(null, () => A.pause(u, e.target.checked)).then(ok => { if (!ok) e.target.checked = !e.target.checked; else toast(e.target.checked ? `${u.first} is paused.` : `${u.first} is back.`); }))});
  },
  async erase(b, id) {
    const l = byId('leaving', id), u = byId('users', id), n = l?.name || (u ? `${u.first} ${u.last}` : 'This person');
    if (await sure('Erase everything?', `${n}'s account, requests, chats, questions and answers are gone for good. Download the records first if the school needs them.`, 'Erase')) run(null, () => A.erase(id), () => toast('Erased.'));
  },
  addTeacher() { sheet({title: 'Add a teacher', body: '<p class="lede">They get this view the next time they sign in with Google.</p><div class="field"><label for="t-n">Name</label><input id="t-n" maxlength="60" placeholder="e.g. Ms. Patel" autofocus></div><div class="field"><label for="t-m">School email</label><input id="t-m" type="email" autocomplete="off"><p class="err" id="w-err" role="alert" hidden></p></div>', foot: '<button class="btn text" type="button" data-shut>Cancel</button><button class="btn dark big" type="button" id="w-go">Add</button>', ready: p => $('#w-go', p).addEventListener('click', e => busy(e.currentTarget, async () => { await A.addTeacher($('#t-m', p).value, $('#t-n', p).value); shut(() => toast('Added.')); }, m => err(p, m)))}); },
  dropTeacher: async (b, id) => { const t = byId('teachers', id); if (await sure(`Remove ${t.name || t.id}?`, 'They lose the teacher view right away.', 'Remove')) run(null, () => A.dropTeacher(t)); },
  addEvent() {
    sheet({title: 'New event', body: `<div class="field"><label for="e-t">Title</label><input id="e-t" maxlength="80" placeholder="e.g. Alumni night" autofocus></div><div class="two"><div class="field"><label for="e-d">Day</label><input id="e-d" type="date"></div><div class="field"><label for="e-h">Starts</label><input id="e-h" type="time" value="18:30"></div></div><div class="two"><div class="field"><label for="e-p">Where</label><input id="e-p" maxlength="80" placeholder="e.g. Library"></div><div class="field"><label for="e-e">Ends <span class="muted">(optional)</span></label><input id="e-e" maxlength="20" placeholder="e.g. 8:00 PM"></div></div><div class="field"><label for="e-x">About</label><textarea id="e-x" rows="3" maxlength="500"></textarea></div><div class="field"><span class="lab">Speaking</span><div class="chips tall" role="group" aria-label="Speaking">${D().alumni.filter(a => a.live).sort((x, y) => x.first.localeCompare(y.first)).map(a => chip('data-sp', a.id, `${a.first} ${a.last}`)).join('') || '<span class="muted">No alumni yet</span>'}</div></div><p class="err" id="w-err" role="alert" hidden></p>`, foot: '<button class="btn text" type="button" data-shut>Cancel</button><button class="btn dark big" type="button" id="w-go">Add it</button>',
      ready(p) { const sp = [], v = id => $('#' + id, p).value.trim(); $('.dlg-body', p).addEventListener('click', e => { const c = e.target.closest('[data-sp]'); if (c) { flipIn(sp, c.dataset.sp); c.setAttribute('aria-pressed', sp.includes(c.dataset.sp)); } }); $('#w-go', p).addEventListener('click', e => { const when = new Date(v('e-d') + 'T' + (v('e-h') || '18:00')).getTime(); if (v('e-t').length < 3 || v('e-p').length < 2 || !(when > Date.now())) return err(p, 'Add a title, a place and a day that is still to come.'); busy(e.currentTarget, async () => { await A.addEvent({title: v('e-t'), when, end: v('e-e'), place: v('e-p'), desc: v('e-x'), speakers: sp.slice(0, 12)}); shut(() => toast('Students can see it now.')); }, m => err(p, m)); }); }});
  },
  dropEvent: async (b, id) => { const e = byId('events', id); if (await sure('Remove this event?', `${e.title} disappears for everyone.`, 'Remove')) run(null, () => A.dropEvent(e)); },
  records: b => run(null, async () => { const csv = await A.records(), a = Object.assign(document.createElement('a'), {href: URL.createObjectURL(new Blob(['\ufeff' + csv], {type: 'text/csv'})), download: `northbound-records-${new Date().toISOString().slice(0, 10)}.csv`}); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, () => toast('Downloaded. Keep it somewhere private.')),
  stopChat: async (b, id) => { if (await sure('Stop this chat?', "Nobody can write in it until you say so. They both see that a teacher stopped it.", 'Stop it')) run(null, () => A.stopChat(byId('chats', id))); },
  allowChat: (b, id) => run(b, () => A.allowChat(byId('chats', id))),
  removeMessage: async (b, id) => { const c = byId('chats', push.chat), m = talk.msgs.find(x => x.id === id); if (await sure('Remove this message?', 'The words disappear for both of them. A copy stays with the reports, only for teachers.', 'Remove')) run(null, () => A.removeMessage(c, m)); }
};

/* ---------- taps, typing, switches ---------- */
document.addEventListener('click', e => {
  if (e.target.classList?.contains('scrim')) return shut();
  const b = e.target.closest('button, a, [data-do]');
  if (!b || b.disabled) return;
  const x = b.dataset;
  if ('shut' in x) return shut();
  if ('back' in x) return back();
  if (x.go) { if (x.go === ui.tab && !push.alum && !push.chat) return $('#v-' + ui.tab).scrollTo({top: 0, behavior: calm() ? 'auto' : 'smooth'}); return tab(x.go); }
  if (x.alum) return $('#sheet').open ? shut(() => slide('alum', x.alum)) : slide('alum', x.alum);
  if (x.chat) return slide('chat', x.chat);
  if ('q' in x) return find(x.q);
  if ('field' in x) { ui.field = x.field; return paintTab('alumni'); }
  for (const k of ['qs', 'rs', 'ps']) if (k in x) { ui[k] = x[k]; return paintTab(ui.tab); }
  if (b.closest('#su')) { if (x.grade) { su.grade = +x.grade; $$('[data-grade]', $('#su')).forEach(g => g.setAttribute('aria-pressed', +g.dataset.grade === su.grade)); } if (x.club) { flipIn(su.clubs, x.club); b.setAttribute('aria-pressed', su.clubs.includes(x.club)); } if (x.pick) { flipIn(su.fields, x.pick); b.setAttribute('aria-pressed', su.fields.includes(x.pick)); } syncSetup(); }
  if (x.do && DO[x.do]) DO[x.do](b, x.id);
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { ui.q = t.value; $('#q-x').hidden = !t.value; paintTab('alumni'); }
  if (t.id === 'pq') { ui.pq = t.value; paintTab('people'); }
  if (t.closest?.('#su')) syncSetup();
  if (t.id === 'ch-in') { $('#v-chat .send').disabled = !t.value.trim(); $('#v-chat .ch-warn').hidden = true; heedIn($('#v-chat .composer'), t.value); }
});
document.addEventListener('change', async e => {
  const k = e.target.dataset?.flip, v = e.target.checked;
  if (!k) return;
  const ok = await busy(null, () => k === 'break' ? A.takeBreak(v) : A.settings({[k]: v}));
  if (!ok) e.target.checked = !v; else toast({break: ['Welcome back.', 'Students can still see you, but nothing new comes in.'], chats: ['Every chat is frozen.', 'Chats are on.'], calls: ['Writing only from now on.', 'Calls and visits are on.'], checkQuestions: ['Questions go straight to the board.', 'Questions wait for you first.'], signups: ['Alum sign-up is closed.', 'Alumni can sign up.']}[k][+v]);
});
document.addEventListener('submit', async e => {
  if (!('chatform' in e.target.dataset)) return;
  e.preventDefault();
  const i = $('#ch-in'), t = i.value.trim(), w = $('#v-chat .ch-warn'), c = byId('chats', push.chat);
  if (!t || i.dataset.busy) return;
  const no = m => { w.textContent = m; w.hidden = false; if (!calm()) { i.classList.remove('shake'); i.offsetWidth; i.classList.add('shake'); } };
  const bad = notAllowed(t);
  if (bad) return no(`${bad} can't be sent here. That keeps you both safe.`);
  i.dataset.busy = 1; i.value = ''; heedIn($('#v-chat .composer'), ''); $('#v-chat .send').disabled = true;
  await busy(null, () => A.say(c, t), m => { i.value = t; $('#v-chat .send').disabled = false; no(m); });
  delete i.dataset.busy;
  i.focus();
});
$('#su-go').addEventListener('click', e => busy(e.currentTarget, async () => { await A.saveStudent(su); ui.edit = ''; changed(); }));
$('#sheet').addEventListener('cancel', e => { e.preventDefault(); shut(); });
$('#stage').addEventListener('scroll', e => { const b = $('.pbar', e.target); if (b && e.target.id === 'v-alum') b.classList.toggle('scrolled', e.target.scrollTop > 120); }, true);
addEventListener('resize', () => { if (ui.tab) { const on = $('#tnav [aria-current]'); $('#tnav').style.setProperty('--x', on ? on.offsetLeft + 14 + 'px' : 0); $('#tnav').style.setProperty('--w', on ? on.offsetWidth - 28 + 'px' : 0); } });
/* buttons sit on top of the keyboard, never under it */
if (window.visualViewport) { const vv = visualViewport, fit = () => { const up = innerHeight - vv.height > 120 && vv.scale < 1.05; html.classList.toggle('kb', up); html.style.setProperty('--vh', up ? vv.height + 'px' : '100%'); html.style.setProperty('--vt', up ? vv.offsetTop + 'px' : '0px'); }; vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }

signInScreen();
html.classList.toggle('framed', framed);
/* the side-by-side page taps and types for you through this */
if (PRACTICE) window.northbound = {db, session: S, act: A, ui, tab, slide, back, shut, find, DO, chat: () => push.chat, alum: () => push.alum};
changed();
