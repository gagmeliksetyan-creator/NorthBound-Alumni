/* The alum sign-up: four short steps, with the page building up on the side. Also used to change a page later. */
import {FIELDS, CLUBS, OPEN, OPEN_TO, kindsOn, STATUS, WHERE, SUGG, CAPS, NOTIFY, REPLY, notAllowed} from './lists.js';
import {$, $$, esc, icon, calm, chip, opt, lower, busy, portrait, toast, EASE, LOGO} from './ui.js';
import {pageCard} from './views.js';

const THIS = new Date().getFullYear();
/* a class graduates in June, so before that the newest one is last year's */
const LAST = new Date().getMonth() >= 5 ? THIS : THIS - 1;
const WAS = /^(college|work|trade|service|gap|other)$/;
/* a saved page back into answers */
export function fromPage(p, acct) {
  const last = p.path[p.path.length - 1] || {}, mid = p.path.length > 2 ? p.path[p.path.length - 2] : null;
  return {first: p.first, last: p.last, year: String(p.cls), status: p.status, where: last.where || '', what: last.what || '', before: mid?.where || '', beforeWhat: mid?.what || '', field: p.field, clubs: [...p.clubs], tags: [...p.ask], open: [...p.open], cap: p.cap, reply: p.reply, note: p.note, thumb: p.thumb, proof: acct?.proof || '', notify: acct?.notify || 'each', kept: p.path, now: p.now, sub: p.sub};
}
const nowLine = j => { const w = j.where.trim(), t = j.what.trim(); return w && t ? (['college', 'work'].includes(j.status) ? `${t} at ${w}` : j.status === 'other' ? `${w}, ${lower(t)}` : `${t}, ${w}`) : t || w; };
/* the answers as a page, in the shape the rules accept */
function toPage(j) {
  const y = +j.year || THIS, now = nowLine(j).slice(0, 90), clubs = CLUBS.filter(c => j.clubs.includes(c));
  const path = [{w: `${y - 4} to ${y}`, where: 'Newton North', what: (clubs.slice(0, 3).join(', ') || 'Graduated').slice(0, 90)}];
  if (j.before.trim()) path.push({w: 'After that', where: j.before.trim().slice(0, 80), what: j.beforeWhat.trim().slice(0, 90)});
  path.push({w: 'Now', where: (j.where.trim() || STATUS[j.status]).slice(0, 80), what: j.what.trim().slice(0, 90)});
  /* a page that already has years and details keeps them unless those answers changed */
  const same = j.kept && j.kept.length === path.length && j.kept.every((p, i) => p.where === path[i].where && (i === 0 || p.what === path[i].what));
  return {first: j.first.trim().slice(0, 40), last: j.last.trim().slice(0, 40), cls: y, status: j.status, now: same && j.now ? j.now : now, sub: same && j.sub ? j.sub : j.status === 'other' ? '' : STATUS[j.status], field: j.field, clubs, ask: j.tags, note: j.note.trim(), path: same ? j.kept.map((p, i) => i ? p : path[0]) : path, thumb: j.thumb, open: OPEN_TO.filter(o => j.open.includes(o)), cap: +j.cap, reply: j.reply};
}

export function joinForm(root, o) {
  const j = {first: '', last: '', year: '', status: 'college', where: '', what: '', before: '', beforeWhat: '', field: '', clubs: [], tags: [], open: ['q'], cap: 5, reply: REPLY[1], note: '', thumb: '', photo: '', proof: '', notify: 'each', agree: !!o.editing, ...o.start};
  if (!WAS.test(j.status)) j.status = 'college';
  let step = 0;
  const kinds = kindsOn(o.site), keep = j.open.filter(k => !kinds.includes(k));
  const years = Array.from({length: 60}, (_, i) => LAST - i), sel = (list, now) => list.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(now) ? ' selected' : ''}>${esc(l)}</option>`).join('');
  root.innerHTML = `<header class="j-top"><button class="icon-btn" type="button" data-j="close" aria-label="${o.editing ? 'Go back' : 'Sign out'}">${icon('close')}</button><div class="j-prog" role="progressbar" aria-label="Sign-up progress" aria-valuemin="1" aria-valuemax="4" aria-valuenow="1"><i></i></div><span class="j-step"></span></header>
  <div class="scroll-y"><div class="j-body"><form novalidate>
    <fieldset class="jstep" data-step="0"><legend><h1>${o.editing ? 'Your page' : 'Who are you?'}</h1></legend><p class="lede">${o.editing ? (o.live ? 'A teacher checks the new version. Students see the old one until then.' : 'Fix what you need to and send it again.') : 'It takes about two minutes. Students see your name and class, never your email.'}</p>
      <div class="two"><div class="field"><label for="j-first">First name</label><input id="j-first" maxlength="40" autocomplete="given-name" value="${esc(j.first)}"><p class="err" hidden></p></div><div class="field"><label for="j-last">Last name</label><input id="j-last" maxlength="40" autocomplete="family-name" value="${esc(j.last)}"><p class="err" hidden></p></div></div>
      <div class="field"><label for="j-year">Graduation year</label><select id="j-year"><option value="">Pick a year</option>${sel(years.map(y => [y, y]), j.year)}</select><p class="err" hidden></p></div>
      <div class="field"><span class="lab" id="j-ph-l">Photo <span class="muted">(optional)</span></span><div class="j-photo"><span class="av xl" id="j-face"></span><div><label class="btn ghost" for="j-photo">${icon('user')}<span>Choose a photo</span></label><input id="j-photo" type="file" accept="image/*" aria-labelledby="j-ph-l"><button type="button" class="link" data-j="nophoto" hidden>Remove</button><p class="hint">It's cropped like a yearbook portrait. Leave it out and we use your initials.</p></div></div></div>
      ${o.live ? '' : `<div class="field"><label for="j-proof">A teacher or coach who'd remember you</label><input id="j-proof" maxlength="120" placeholder="e.g. my homeroom teacher, my soccer coach" value="${esc(j.proof)}"><p class="hint">Only teachers see this. It helps them check you went to North. You're signed in as ${esc(o.email)}.</p></div>`}
    </fieldset>
    <fieldset class="jstep" data-step="1" hidden><legend><h1>What do you do now?</h1></legend><p class="lede">Students search by college, job and field.</p>
      <div class="field"><span class="lab">Right now I'm</span><div class="chips" role="group" aria-label="Right now I'm">${Object.entries(STATUS).map(([v, l]) => chip('data-jstatus', v, l, j.status === v, false)).join('')}</div></div>
      <div class="field"><label for="j-where"></label><input id="j-where" maxlength="80" list="j-names" value="${esc(j.where)}"><p class="err" hidden></p></div>
      <div class="field"><label for="j-what"></label><input id="j-what" maxlength="90" value="${esc(j.what)}"></div>
      <div class="field"><label for="j-field">Closest field</label><select id="j-field"><option value="">Pick one</option>${sel(FIELDS, j.field)}</select><p class="err" hidden></p></div>
      <div class="two" data-before><div class="field"><label for="j-before">College before that <span class="muted">(optional)</span></label><input id="j-before" maxlength="80" list="j-names" value="${esc(j.before)}"></div><div class="field"><label for="j-bwhat">What you studied</label><input id="j-bwhat" maxlength="90" value="${esc(j.beforeWhat)}"></div></div>
      <datalist id="j-names">${(window.FeltWall?.names || []).filter(n => !/^(Newton North|Union|Army)/.test(n)).map(n => `<option value="${esc(n)}">`).join('')}</datalist>
    </fieldset>
    <fieldset class="jstep" data-step="2" hidden><legend><h1>Back at North</h1></legend><p class="lede">Students love finding someone who did what they do.</p>
      <div class="field"><span class="lab">Sports and clubs</span><div class="chips" role="group" aria-label="Sports and clubs">${CLUBS.map(c => chip('data-jclub', c, c, j.clubs.includes(c))).join('')}</div></div>
      <div class="field"><label for="j-tag">Ask me about</label><div class="chips" id="j-tags"></div><div class="tagin"><input id="j-tag" placeholder="e.g. Picking a major" enterkeyhint="done" maxlength="40"><button type="button" class="btn ghost" data-j="tag">Add</button></div><p class="hint">Up to five. Tap a suggestion to add it.</p><p class="err" hidden></p><div class="chips sugg" id="j-sugg"></div></div>
    </fieldset>
    <fieldset class="jstep" data-step="3" hidden><legend><h1>How can you help?</h1></legend><p class="lede">You choose what you're up for. You can change it anytime.</p>
      <div class="field" id="j-open"><span class="lab">I'm open to</span><div class="opts" role="group" aria-label="I'm open to">${kinds.map(k => opt('j-o-' + k, k, [OPEN[k].join, OPEN[k].jdesc], j.open.includes(k), 'checkbox')).join('')}</div>${o.site.calls ? '' : '<p class="hint">Calls and visits are off right now.</p>'}<p class="err" hidden></p></div>
      <div class="field"><span class="lab">Monthly requests</span><div class="chips" role="group" aria-label="Monthly requests">${CAPS.map(([v, l]) => chip('data-jcap', v, l, +j.cap === v, false)).join('')}</div></div>
      <div class="field"><span class="lab">I usually reply</span><div class="chips" role="group" aria-label="I usually reply">${REPLY.map(l => chip('data-jreply', l, l, j.reply === l, false)).join('')}</div></div>
      ${o.live ? '' : `<div class="field"><span class="lab">Email me</span><div class="chips" role="group" aria-label="Email me">${NOTIFY.map(([v, l]) => chip('data-jnotify', v, l, j.notify === v, false)).join('')}</div></div>`}
      <div class="field"><label for="j-note">Your note <span class="muted">(optional)</span></label><textarea id="j-note" rows="3" maxlength="220" placeholder="Something you wish you'd known in high school">${esc(j.note)}</textarea><p class="hint" id="j-note-n"></p><p class="err" hidden></p></div>
      ${o.editing ? '' : `<div class="field"><label class="agree"><input type="checkbox" id="j-agree"><span>I went to Newton North, I'll be kind, and I'll only talk to students on Northbound, where teachers can read it.</span></label><p class="err" hidden></p></div>`}
      <p class="err" id="j-err" role="alert" hidden></p>
    </fieldset></form>
    <aside class="j-prev"><p class="j-prev-l">${o.editing ? 'The new version' : 'Your yearbook page'}</p><div id="j-card"></div></aside></div></div>
  <footer class="foot"><div class="foot-in wide"><button class="btn text" type="button" data-j="back">Back</button><button class="btn dark big" type="button" data-j="next">Next</button></div></footer>`;

  const q = s => $(s, root), bad = (sel, msg) => { const f = q(sel)?.closest('.field'), e = f && $('.err', f), i = q(sel); if (!e) return; e.textContent = msg || ''; e.hidden = !msg; if (i.matches('input,select,textarea')) msg ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'); };
  const preview = () => { q('#j-card').innerHTML = pageCard({...toPage(j), open: kinds.filter(k => j.open.includes(k)), cls: +j.year || 0, thumb: j.photo || j.thumb}); const f = q('#j-face'); f.className = 'av xl' + (j.thumb ? '' : ' no'); f.innerHTML = j.thumb ? `<img src="${esc(j.photo || j.thumb)}" alt="">` : `<b>${esc(((j.first[0] || '?') + (j.last[0] || '')).toUpperCase())}</b>`; q('[data-j=nophoto]').hidden = !j.thumb; q('#j-note-n').textContent = `${j.note.length} of 220`; };
  const labels = () => { const l = WHERE[j.status]; q('label[for=j-where]').textContent = l[0]; q('#j-where').placeholder = l[1]; q('label[for=j-what]').textContent = l[2]; q('#j-what').placeholder = l[3]; q('[data-before]').hidden = j.status === 'college' || j.status === 'gap'; };
  const tags = () => { q('#j-tags').innerHTML = j.tags.map((t, i) => `<button type="button" class="chip on" data-jrm="${i}" aria-label="Remove ${esc(t)}">${esc(t)}${icon('close')}</button>`).join(''); q('#j-sugg').innerHTML = j.tags.length >= 5 ? '' : SUGG.filter(s => !j.tags.includes(s)).map(s => `<button type="button" class="chip" data-jsugg="${esc(s)}">${icon('plus')}${esc(s)}</button>`).join(''); };
  const add = t => { t = String(t || '').trim().replace(/\s+/g, ' '); if (!t || j.tags.length >= 5) return; const w = notAllowed(t); if (w) return bad('#j-tag', `${w} can't go on your page.`); bad('#j-tag'); t = t[0].toUpperCase() + t.slice(1); if (!j.tags.some(x => x.toLowerCase() === t.toLowerCase())) j.tags.push(t.slice(0, 40)); tags(); preview(); };
  const press = (attr, on) => $$(`[data-${attr}]`, root).forEach(b => b.setAttribute('aria-pressed', on(b.getAttribute('data-' + attr))));
  function show(n, dir) {
    step = n;
    $$('.jstep', root).forEach(s => { const on = +s.dataset.step === n; if (s.hidden === on) { s.hidden = !on; if (on && dir && !calm()) s.animate([{opacity: 0, transform: `translateX(${dir * 32}px)`}, {opacity: 1, transform: 'none'}], {duration: 380, easing: EASE}); } });
    q('.j-prog i').style.width = (n + 1) * 25 + '%'; q('.j-prog').setAttribute('aria-valuenow', n + 1); q('.j-step').textContent = `Step ${n + 1} of 4`;
    q('[data-j=back]').style.visibility = n ? 'visible' : 'hidden'; q('[data-j=next]').textContent = n === 3 ? 'Send to a teacher' : 'Next';
    if (dir) q('.scroll-y').scrollTop = 0;
  }
  function good(n) {
    const e = [];
    if (n === 0) { if (!j.first.trim()) e.push(['#j-first', 'Add your first name.']); if (!j.last.trim()) e.push(['#j-last', 'Add your last name.']); const w = notAllowed(j.first), v = notAllowed(j.last); if (w) e.push(['#j-first', `${w} can't be a name.`]); if (v) e.push(['#j-last', `${v} can't be a name.`]); if (!j.year) e.push(['#j-year', 'Pick the year you graduated.']); }
    if (n === 1) { if (nowLine(j).length < 2) e.push(['#j-where', 'Add where you are or what you do.']); if (!j.field) e.push(['#j-field', 'Pick the closest field.']); const w = notAllowed(nowLine(j) + ' ' + j.before + ' ' + j.beforeWhat); if (w) e.push(['#j-where', `${w} can't go on your page.`]); }
    if (n === 2) { const t = q('#j-tag'); if (t.value.trim()) { add(t.value); t.value = ''; } }
    if (n === 3) { if (!kinds.some(k => j.open.includes(k))) e.push(['#j-open .opts', 'Pick at least one way to help.']); const w = notAllowed(j.note); if (w) e.push(['#j-note', `${w} can't go on your page.`]); if (!j.agree) e.push(['#j-agree', 'Check the box to go on.']); }
    for (const s of [['#j-first', '#j-last', '#j-year'], ['#j-where', '#j-field'], [], ['#j-open .opts', '#j-note', '#j-agree']][n]) if (q(s)) bad(s, e.find(x => x[0] === s)?.[1]);
    if (e.length) (q(e[0][0]).matches('input,select,textarea') ? q(e[0][0]) : $('input', q(e[0][0])))?.focus();
    return !e.length;
  }
  async function next(b) {
    if (!good(step)) return;
    if (step < 3) return show(step + 1, 1);
    const e = q('#j-err');
    e.hidden = true;
    await busy(b, () => o.send(toPage(j), {proof: j.proof.trim(), notify: j.notify, photo: j.photo}), m => { e.textContent = m; e.hidden = false; });
  }
  root.oninput = e => { const k = {'j-first': 'first', 'j-last': 'last', 'j-year': 'year', 'j-proof': 'proof', 'j-where': 'where', 'j-what': 'what', 'j-field': 'field', 'j-before': 'before', 'j-bwhat': 'beforeWhat', 'j-note': 'note'}[e.target.id]; if (k) { j[k] = e.target.value; bad('#' + e.target.id); preview(); } };
  root.onchange = async e => {
    const t = e.target;
    if (t.id === 'j-agree') { j.agree = t.checked; bad('#j-agree'); }
    if (t.closest('#j-open')) { j.open = [...$$('#j-open input:checked', root).map(i => i.value), ...keep]; $$('#j-open .opt', root).forEach(x => x.classList.toggle('sel', $('input', x).checked)); bad('#j-open .opts'); preview(); }
    if (t.id === 'j-photo' && t.files[0]) { try { const p = await portrait(t.files[0]); j.photo = p.photo; j.thumb = p.thumb; preview(); } catch (x) { toast("That file isn't a photo this browser can open. Try a JPEG."); } t.value = ''; }
  };
  root.onkeydown = e => { if (e.key === 'Enter' && e.target.id === 'j-tag') { e.preventDefault(); add(e.target.value); e.target.value = ''; } else if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); next(q('[data-j=next]')); } };
  root.onclick = e => {
    const b = e.target.closest('button'), x = b?.dataset;
    if (!b) return;
    if (x.j === 'close') return o.close();
    if (x.j === 'back') return show(step - 1, -1);
    if (x.j === 'next') return next(b);
    if (x.j === 'tag') { add(q('#j-tag').value); q('#j-tag').value = ''; q('#j-tag').focus(); }
    if (x.j === 'nophoto') { j.thumb = j.photo = ''; preview(); }
    if (x.jrm) { j.tags.splice(+x.jrm, 1); tags(); preview(); }
    if (x.jsugg) add(x.jsugg);
    if (x.jstatus) { j.status = x.jstatus; press('jstatus', v => v === j.status); labels(); preview(); }
    if (x.jclub) { const i = j.clubs.indexOf(x.jclub); i < 0 ? j.clubs.push(x.jclub) : j.clubs.splice(i, 1); press('jclub', v => j.clubs.includes(v)); preview(); }
    if (x.jcap) { j.cap = +x.jcap; press('jcap', v => +v === j.cap); }
    if (x.jreply) { j.reply = x.jreply; press('jreply', v => v === j.reply); }
    if (x.jnotify) { j.notify = x.jnotify; press('jnotify', v => v === j.notify); }
  };
  labels(); tags(); preview(); show(0, 0);
  return {j, show};
}
