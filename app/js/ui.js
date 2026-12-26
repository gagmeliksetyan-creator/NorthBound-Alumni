/* Helpers every screen uses. Same look and same manners as the demo. */
import {OPEN} from './lists.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
export const EASE = 'cubic-bezier(.2,.75,.2,1)', EASE_OUT = 'cubic-bezier(.22,1,.36,1)', EXIT = 'cubic-bezier(.4,0,1,1)', DAY = 864e5;
export const calm = () => document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
export const wide = () => matchMedia('(min-width: 720px)').matches;
export const icon = (n, c = '') => { const [a, b] = window.ICONS[n] || ['']; return `<svg class="ic${c ? ' ' + c : ''}" viewBox="0 0 256 256" aria-hidden="true"><path${b ? ' class="o"' : ''} d="${a}"/>${b ? `<path class="f" d="${b}"/>` : ''}</svg>`; };
export const norm = s => String(s ?? '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
/* how long the longest word is, so big type can make room for it */
export const longest = s => Math.max(...String(s).split(/[\s-]+/).map(w => w.length));
export const cap = s => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
export const lower = t => /^[A-Z]{2,}|^[A-Z][a-z]*[A-Z]/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
export const and = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
export const count = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

/* ---------- time ---------- */
export const dayGap = t => Math.round((new Date(new Date(t).toDateString()) - new Date(new Date().toDateString())) / DAY);
const wkday = t => new Date(t).toLocaleDateString('en-US', {weekday: 'long'});
export const clock = t => new Date(t).toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'});
export function ago(t) {
  const m = Math.round((Date.now() - t) / 6e4), d = -dayGap(t);
  if (m < 2) return 'just now';
  if (m < 60) return m + ' minutes ago';
  if (d <= 0) return 'today';
  if (d === 1) return 'yesterday';
  if (d < 7) return 'on ' + wkday(t);
  if (d < 14) return 'last week';
  if (d < 28) return ['two', 'three'][d < 21 ? 0 : 1] + ' weeks ago';
  if (d < 60) return 'last month';
  return 'in ' + new Date(t).toLocaleDateString('en-US', {month: 'long'});
}
export const said = t => cap(ago(t).replace(/^on /, ''));
export function soon(t) {
  const d = dayGap(t);
  if (d === 0) return 'Today';
  if (d === 1) return 'Tomorrow';
  if (d > 1 && d < 7) return 'This ' + wkday(t);
  return new Date(t).toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'});
}
export const callTime = t => soon(t) + ', ' + clock(t);
/* the same inside a sentence: today, tomorrow, this Saturday, on Wednesday, January 13 */
export const when = t => { const s = soon(t); return /^(Today|Tomorrow|This )/.test(s) ? s[0].toLowerCase() + s.slice(1) : 'on ' + s; };
export const callWhen = t => when(t) + ', ' + clock(t);

/* ---------- people ---------- */
export const initials = a => ((a.first || '?')[0] + ((a.last || '')[0] || '')).toUpperCase();
export const face = (a, size = '') => a?.thumb ? `<span class="av ${size}" aria-hidden="true"${/xl|hero/.test(size) && a.id && a.thumb.startsWith('data:') ? ` data-big="${esc(a.id)}"` : ''}><img src="${esc(a.thumb)}" alt="" decoding="async"></span>` : `<span class="av ${size} no" aria-hidden="true"><b>${esc(initials(a || {}))}</b></span>`;
/* students are only ever a first name and one letter */
export const kidFace = (name, size = '') => face({first: name.split(' ')[0], last: name.split(' ')[1]}, size);
export const yr = c => c ? `<span class="yr"><span aria-hidden="true">’${String(c).slice(-2)}</span><span class="sr">Class of ${esc(c)}</span></span>` : '<span class="yr" aria-hidden="true">’??</span>';
export const chip = (attr, val, label, on = false, tick = true) => `<button type="button" class="chip" ${attr}="${esc(val)}" aria-pressed="${on}">${tick ? icon('check', 'ck') : ''}${esc(label)}</button>`;
export const opt = (name, val, o, on, type = 'radio') => `<label class="opt${on ? ' sel' : ''}"><input type="${type}" name="${name}" value="${esc(val)}"${on ? ' checked' : ''}><span class="oi">${icon(OPEN[val].icon)}</span><span><b>${esc(o[0])}</b><small>${esc(o[1])}</small></span></label>`;
export const seg = (attr, items, now) => `<div class="segctl${items.length === 3 ? ' three' : ''}" role="tablist" style="--i:${Math.max(0, items.findIndex(i => i[0] === now))}"><span class="seg-ind" aria-hidden="true"></span>${items.map(([v, l, n]) => `<button type="button" role="tab" ${attr}="${v}" aria-selected="${v === now}">${esc(l)}${n !== undefined ? `<b>${n}</b>` : ''}</button>`).join('')}</div>`;
export const LOGO = '<span class="logo"><img class="mk" src="../img/logo.webp" width="47" height="36" alt="">Northbound</span>';

/* ---------- small moments ---------- */
export const hush = () => $('#toast').classList.remove('on');
export function toast(msg) {
  const t = $('#toast');
  ($('dialog[open]') || document.body).appendChild(t);
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('on'), Math.max(2400, msg.length * 55));
}
export function confetti(el) {
  if (calm() || !el) return;
  const r = el.getBoundingClientRect(), host = $('dialog[open]') || document.body, cols = ['#f47b20', '#17140f', '#ffffff', '#c8c5c0'];
  for (let i = 0; i < 34; i++) {
    const p = document.createElement('i');
    p.className = 'cf';
    p.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${cols[i % 4]};width:${5 + Math.random() * 6}px;height:${9 + Math.random() * 9}px;`;
    host.appendChild(p);
    const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 150, dx = Math.cos(a) * d, dy = Math.sin(a) * d - 70;
    p.animate([{transform: 'translate(-50%,-50%) rotate(0deg)', opacity: 1}, {transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 160}px)) rotate(${Math.random() * 720 - 360}deg)`, opacity: 0}], {duration: 900 + Math.random() * 700, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards'}).onfinish = () => p.remove();
  }
}

/* ---------- one sheet for everything that opens on top ---------- */
let onShut = null;
const dlg = () => $('#sheet');
/* sheet({title, face, body, foot, ready(panel)}) */
export function sheet(o) {
  const d = dlg(), p = $('.panel', d), was = d.open && !d._closing;
  p.innerHTML = `<div class="dlg-head">${o.face || ''}<h2 id="sheet-t" tabindex="-1">${esc(o.title)}</h2><button type="button" class="icon-btn" data-shut aria-label="Close">${icon('close')}</button></div><div class="dlg-body">${o.body || ''}</div>${o.foot ? `<div class="dlg-foot">${o.foot}</div>` : ''}`;
  onShut = o.shut || null;
  /* an old complaint goes away as soon as you start fixing it */
  $('.dlg-body', p).addEventListener('input', () => { const e = $('#w-err', p); if (e) e.hidden = true; }, true);
  if (d._closing) { d._closing = false; p.getAnimations().forEach(x => x.cancel()); $('.scrim', d).getAnimations().forEach(x => x.cancel()); }
  if (!d.open) try { d.showModal(); } catch (e) { d.setAttribute('open', ''); }
  if (!calm()) {
    if (was) $('.dlg-body', p).animate([{opacity: 0, transform: 'translateX(20px)'}, {opacity: 1, transform: 'none'}], {duration: 260, easing: EASE});
    else {
      $('.scrim', d).animate([{opacity: 0}, {opacity: 1}], {duration: 260, easing: 'ease-out'});
      p.animate(wide() ? [{opacity: 0, transform: 'translateY(14px) scale(.97)'}, {opacity: 1, transform: 'none'}] : [{transform: 'translateY(100%)'}, {transform: 'none'}], {duration: wide() ? 280 : 420, easing: EASE});
    }
  }
  const body = $('.dlg-body', p);
  body.scrollTop = 0;
  /* a long sheet with nothing to press in it: the arrow keys can still scroll it */
  if (body.scrollHeight > body.clientHeight + 1 && !$('a[href],button,input,select,textarea', body)) body.tabIndex = 0;
  ($('[autofocus]', p) || $('#sheet-t')).focus({preventScroll: true});
  o.ready?.(p);
  return p;
}
export function shut(then) {
  const d = dlg(), p = $('.panel', d), s = $('.scrim', d);
  if (!d.open || d._closing) return then?.();
  d._closing = true;
  const done = () => { if (!d._closing) return; d._closing = false; const f = onShut; onShut = null; try { d.close(); } catch (e) { d.removeAttribute('open'); } p.getAnimations().forEach(x => x.cancel()); s.getAnimations().forEach(x => x.cancel()); p.innerHTML = ''; f?.(); then?.(); };
  if (calm()) return done();
  s.animate([{opacity: 1}, {opacity: 0}], {duration: 220, fill: 'forwards'});
  p.animate(wide() ? [{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'translateY(10px) scale(.98)'}] : [{transform: 'none'}, {transform: 'translateY(100%)'}], {duration: 250, easing: EXIT, fill: 'forwards'}).onfinish = done;
}
/* closed by the browser itself, like a second Esc */
$('#sheet').addEventListener('close', () => { const d = dlg(); if (d.open) return; d._closing = false; const f = onShut; onShut = null; f?.(); });
/* a yes or no question. Resolves true or false. */
export const sure = (title, text, yes, no = 'Cancel') => new Promise(ok => {
  let v = false;
  sheet({title, body: `<p class="lede">${esc(text)}</p>`, foot: `<button class="btn text" type="button" data-shut>${esc(no)}</button><button class="btn dark big" type="button" data-yes>${esc(yes)}</button>`, shut: () => ok(v), ready: p => $('[data-yes]', p).addEventListener('click', () => { v = true; shut(); })});
});
/* the last page of a sheet: it worked */
export const doneBox = (title, text, more = '') => sheet({title, body: `<div class="ok-box"><svg class="tick" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="25"/><path d="m15 27 7 7 15-16"/></svg><p class="lede">${esc(text)}</p></div>`, foot: `<span>${more}</span><button class="btn dark big" type="button" data-shut>Done</button>`, ready: p => setTimeout(() => confetti($('.tick', p)), calm() ? 0 : 240)});

/* a button that waits for something: it can't be pressed twice, and a problem is shown in words */
export async function busy(btn, what, fail) {
  if (btn?.disabled) return false;
  const was = btn?.innerHTML;
  if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spin" aria-hidden="true"></span>' + was; }
  try { await what(); return true; } catch (e) {
    const known = !!e.known, msg = known ? e.message : navigator.onLine === false ? "You're offline. Try again when you have a connection." : e.message === 'taken' || e.code === 'permission-denied' ? "That didn't go through. Someone may have changed something, so refresh and try again." : "That didn't go through. Try again in a moment.";
    if (!known) console.warn(e);
    fail ? fail(msg) : toast(msg);
    return false;
  } finally { if (btn?.isConnected) { btn.disabled = false; btn.innerHTML = was; } }
}

/* ---------- photos: cropped to a yearbook portrait before they leave the phone ---------- */
/* read through an <img>, which turns sideways phone photos the right way up. createImageBitmap doesn't on older iPhones */
const picture = file => new Promise((yes, no) => {
  const i = new Image(), bad = () => { URL.revokeObjectURL(i.src); no(new Error('not a photo')); };
  if (file.type.includes('svg')) return bad();
  i.onload = () => i.width ? yes(i) : bad();
  i.onerror = bad;
  i.src = URL.createObjectURL(file);
});
export async function portrait(file) {
  const img = await picture(file);
  const cut = (w, h, q) => {
    const c = Object.assign(document.createElement('canvas'), {width: w, height: h}), k = Math.max(w / img.width, h / img.height), g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, (w - img.width * k) / 2, Math.max(h - img.height * k, (h - img.height * k) * .35), img.width * k, img.height * k);
    return c.toDataURL('image/jpeg', q);
  };
  let q = .82, photo = cut(480, 600, q), thumb = cut(104, 130, .72), t = .72;
  while (photo.length > 88000 && q > .3) photo = cut(480, 600, q -= .08);
  while (thumb.length > 6800 && t > .3) thumb = cut(104, 130, t -= .08);
  URL.revokeObjectURL(img.src);
  return {photo, thumb};
}
