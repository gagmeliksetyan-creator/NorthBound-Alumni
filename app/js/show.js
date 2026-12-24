/* Three phones on one page. Each is the real thing in its own frame. This page passes messages between them and keeps score. */
const $ = s => document.querySelector(s), KEY = 'northbound-practice-1-show', CHAT = 'jordan_maya-okafor';
const PEOPLE = [['jordan', 'Jordan', 'junior at North'], ['maya-okafor', 'Maya', 'class of 2023'], ['alvarez', 'Ms. Alvarez', 'teacher']];
const STEPS = [
  ['Jordan asks Maya', "On Jordan's phone, tap Maya's picture, then Ask Maya."],
  ['Maya answers', "Maya got it right away. On her phone, tap Reply."],
  ['Jordan asks to chat', "Jordan's answer is in the Inbox. Tap Ask to chat."],
  ['Maya says yes', "On Maya's phone, open Chats and tap Yes. Nothing opens before that."],
  ['They talk', 'Open the chat on both phones and say something. Then try to send a phone number.'],
  ['A teacher can read it', "On Ms. Alvarez's phone, open Chats and tap the two of them."]
];
const wide = () => matchMedia('(min-width: 900px)').matches, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let done = new Set(), spoke = new Set(), frames = [], on = 0, run = 0, runs = 0;

/* ---------- the phones ---------- */
function build() {
  try { localStorage.removeItem(KEY); } catch (e) {}
  $('#phones').innerHTML = PEOPLE.map(([id, n, r], i) => `<section class="fon${i === on ? ' on' : ''}" aria-label="${n}'s phone"><p class="fon-l"><b>${n}</b>${r}</p><div class="fon-in"><iframe title="${n}'s phone" src="index.html?as=${id}&room=show"></iframe></div></section>`).join('');
  frames = [...document.querySelectorAll('iframe')];
  $('#pick').innerHTML = PEOPLE.map(([, n], i) => `<button type="button" data-i="${i}" aria-pressed="${i === on}">${n}</button>`).join('');
  fit();
}
/* as big as the window allows, and the same size for all three */
function fit() {
  const box = $('#phones'), s = getComputedStyle(box), w = box.clientWidth - parseFloat(s.paddingLeft) * 2, h = box.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom) - 42;
  document.querySelectorAll('.fon').forEach(p => {
    const f = p.querySelector('iframe'), i = p.querySelector('.fon-in');
    if (!wide()) return f.style.cssText = `width:${box.clientWidth}px;height:${box.clientHeight}px`;
    const k = Math.min((w - parseFloat(s.columnGap) * 2) / 3 / 375, h / 680, 1.35), H = Math.min(812, h / k);
    f.style.cssText = `width:375px;height:${H}px;transform:scale(${k})`;
    i.style.width = 375 * k + 'px'; i.style.height = H * k + 'px';
  });
}
const pick = i => { on = i; document.querySelectorAll('.fon').forEach((p, j) => p.classList.toggle('on', j === i)); document.querySelectorAll('#pick button').forEach((b, j) => { b.setAttribute('aria-pressed', j === i); if (j === i) b.classList.remove('news'); }); };
const news = i => { if (i !== on) $(`#pick [data-i="${i}"]`)?.classList.add('news'); };

/* ---------- keeping score ---------- */
function score() {
  const now = STEPS.findIndex((_, i) => !done.has(i));
  $('#score').innerHTML = STEPS.map(([t, how], i) => `<li class="${done.has(i) ? 'done' : i === now ? 'now' : ''}"${i === now ? ' aria-current="step"' : ''}><div><b>${t}</b>${run ? '' : `<span>${how}</span>`}</div></li>`).join('');
  $('#hint').textContent = now < 0 ? 'That was all six. Now try it yourself.' : run ? STEPS[now][0] + '.' : STEPS[now][1];
  $('#hint').classList.toggle('end', now < 0);
  $('#play').textContent = run ? 'Stop' : now < 0 ? 'Play it again' : 'Play it for me';
}
const tick = i => { if (!done.has(i)) { for (let k = 0; k <= i; k++) done.add(k); $('#score').children[i]?.classList.add('done'); setTimeout(score, 620); } };
function watch(ops) {
  for (const [verb, path, data = {}] of ops) {
    if (/^requests\/jordan_\d/.test(path) && verb === 'add' && data.to === 'maya-okafor') { tick(0); news(1); }
    if (/^requests\/jordan_\d/.test(path) && ['replied', 'time'].includes(data.status)) { tick(1); news(0); }
    if (path === 'chats/' + CHAT) { if (data.status === 'asked') { tick(2); news(1); } if (data.status === 'open') { tick(3); news(0); } }
    if (path.startsWith(`chats/${CHAT}/messages/`) && data.by) { spoke.add(data.by); news(data.by === 'jordan' ? 1 : 0); if (spoke.size > 1) { tick(4); news(2); } }
  }
}
addEventListener('message', e => {
  const i = frames.findIndex(f => f.contentWindow === e.source), m = e.data;
  if (i < 0 || !m?.northbound) return;
  if (m.northbound === 'open') { if (m.role === 'teacher' && m.kind === 'chat' && m.id === CHAT && done.has(3)) tick(5); return; }
  if (m.northbound !== KEY) return;
  frames.forEach((f, j) => { if (j !== i) f.contentWindow.postMessage(m, '*'); });
  if (m.ops) watch(m.ops);
});

/* ---------- playing it ---------- */
const wait = ms => new Promise(r => setTimeout(r, ms));
const doc = i => { try { return frames[i].contentDocument; } catch (e) { return null; } };
const seen = el => el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
async function find(i, sel, me) {
  for (let n = 0; n < 160; n++) { if (run !== me) throw 'stop'; const el = [...(doc(i)?.querySelectorAll(sel) || [])].find(seen); if (el && !el.disabled) return el; await wait(50); }
  throw 'lost ' + sel;
}
async function tap(i, sel, me, after = 500) {
  const el = await find(i, sel, me);
  if (!wide()) pick(i);
  const mid = () => el.getBoundingClientRect(), view = frames[i].contentWindow;
  const r0 = mid();
  if (r0.top < 70 || r0.bottom > view.innerHeight - 90 || r0.left < 0 || r0.right > view.innerWidth) { el.scrollIntoView({block: 'center', inline: 'center', behavior: calm ? 'auto' : 'smooth'}); await wait(calm ? 0 : 550); }
  for (let last = null, n = 0; n < 40; n++) { const r = mid(), v = Math.round(r.top) + ',' + Math.round(r.left); if (v === last) break; last = v; await wait(40); }
  if (run !== me) throw 'stop';
  const f = frames[i].getBoundingClientRect(), k = f.width / view.innerWidth, r = mid(), x = f.left + (r.left + Math.min(r.width / 2, 150)) * k, y = f.top + (r.top + Math.min(r.height / 2, 120)) * k, g = $('#finger');
  g.style.transform = `translate(${x}px, ${y}px)`; g.classList.add('on');
  await wait(calm ? 60 : 560);
  if (run !== me) throw 'stop';
  g.classList.add('down');
  await wait(calm ? 0 : 140);
  el.click();
  await wait(260); g.classList.remove('down');
  if (after > 1000) { await wait(240); g.classList.remove('on'); after -= 240; } /* so it isn't sitting on what just appeared */
  await wait(after);
}
async function type(i, sel, text, me) {
  const el = await find(i, sel, me), set = v => { el.value = v; el.dispatchEvent(new (frames[i].contentWindow.InputEvent)('input', {bubbles: true})); };
  if (!wide()) pick(i);
  el.scrollIntoView({block: 'nearest'});
  for (let n = calm ? text.length : 1; n <= text.length; n++) { if (run !== me) throw 'stop'; set(text.slice(0, n)); if (n % 40 === 0) el.scrollTop = el.scrollHeight; await wait(/[.,?!]/.test(text[n - 1]) ? 130 : 26); }
  await wait(450);
}
async function play() {
  const me = run = ++runs, J = 0, M = 1, T = 2, t = (...a) => tap(...a.slice(0, 2), me, a[2]), w = (...a) => type(...a, me);
  if (done.size) restart();
  score();
  try {
    await find(J, '#h-rail [data-alum="maya-okafor"]', me); await wait(900);
    await t(J, '#h-rail [data-alum="maya-okafor"]', 900);
    await t(J, '#v-alum .p-cta [data-do=ask]', 600);
    await t(J, '[data-t="Applying early decision"]', 300);
    await w(J, '#w-in', "Hi Maya, I'm Jordan, a junior at North. I'm in DECA too. How did you know early decision was right for you?");
    await t(J, '#w-go', 1500);
    await t(J, '#sheet [data-shut].big', 300);
    await t(M, '.req [data-do=reply]', 600);
    await w(M, '#w-in', "I visited three times and stopped comparing it to anywhere else. If you're still making lists, wait for regular decision.");
    await t(M, '#w-go', 1200);
    await t(M, '#sheet [data-shut].big', 300);
    await t(J, '#v-alum [data-back]', 500);
    await t(J, '#tabs [data-go=inbox]', 1100);
    await t(J, '.reply [data-do=invite]', 700);
    await t(M, '#tabs [data-go=chats]', 700);
    await t(M, `[data-do=accept][data-id="${CHAT}"]`, 900);
    await t(J, `#i-chats [data-chat="${CHAT}"]`, 800);
    await w(J, '#ch-in', 'Thank you! Can I text you? 617-555-0142');
    await t(J, '#v-chat .send', 3200);
    await w(J, '#ch-in', 'Thank you! What did you write your essay about?');
    await t(J, '#v-chat .send', 700);
    await w(M, '#ch-in', 'The time our DECA pitch fell apart on stage.');
    await t(M, '#v-chat .send', 900);
    await t(T, '#tabs [data-go=chats]', 800);
    await t(T, `#c-list [data-chat="${CHAT}"]`, 1600);
  } catch (e) { if (e !== 'stop') console.warn(e); }
  if (run === me) stop();
}
const stop = () => { run = 0; $('#finger').classList.remove('on', 'down'); score(); };
function restart() { done = new Set(); spoke = new Set(); on = 0; build(); score(); }
$('#play').addEventListener('click', () => run ? stop() : play());
$('#again').addEventListener('click', () => { stop(); restart(); });
$('#pick').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(+b.dataset.i); });
addEventListener('resize', fit);
build(); score();
/* playing needs to reach into the phones, which some viewers don't allow */
frames[0].addEventListener('load', () => { $('#play').hidden = !doc(0); });
if (new URLSearchParams(location.search).has('play')) setTimeout(play, 1200);
