/* Everything a person can do. The same code runs in practice mode and for real.
   For real, firestore.rules checks each one again on Google's side. */
import {NOW, plus, time, newId} from './ops.js';
import {notAllowed} from './lists.js';
import {sounds, NOTICED} from './care.js';

/* an error with a message people can read */
export class Oops extends Error { known = true; }
const clean = t => { const w = notAllowed(t); if (w) throw new Oops(`${w} can't be sent here. That keeps every conversation where a teacher can see it.`); return String(t).trim(); };
/* every word on a page, the same ones firestore.rules looks at */
const cleanPage = p => [p.first, p.last, p.now, p.sub, p.note, ...p.clubs, ...p.ask, ...p.path.flatMap(s => [s.w, s.where, s.what])].forEach(clean);
const utc = () => { const d = new Date(), m = d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1); return {month: m, day: m + '-' + d.getUTCDate()}; };
export const shortName = a => a.last ? `${a.first} ${a.last[0]}.` : a.first;
export const PAGE = ['first', 'last', 'cls', 'status', 'now', 'sub', 'field', 'clubs', 'ask', 'note', 'path', 'thumb', 'open', 'cap', 'reply'];
const pick = (o, keys) => Object.fromEntries(keys.filter(k => o[k] !== undefined).map(k => [k, o[k]]));

/* st() returns what's known right now: {user, role, acct, page, site, requests, chats} */
export function actions(db, st) {
  const me = () => st().user.uid, name = () => st().role === 'teacher' ? st().user.name || st().user.email : st().role === 'alum' ? `${st().acct.first} ${st().acct.last}` : shortName(st().acct);
  const change = (path, data) => db.commit([['change', path, data]]);
  /* a teacher's note goes on the private account. Every student can open the page itself. */
  /* teachers hear about it first, so they know even if the message itself doesn't go through */
  const heads = async (kind, ref, text) => { if (st().role === 'student' && sounds(text)) await db.commit([['add', 'flags/' + newId(), {by: me(), byName: name(), kind, ref, why: NOTICED + text.slice(0, 400), at: NOW, done: false}]]); };
  const checked = (id, why = '') => ['change', 'users/' + id, {why: why.trim(), checkedBy: st().user.email, checkedAt: NOW}];
  const A = {
    /* ---------- accounts ---------- */
    async saveStudent(p) {
      const {user, acct} = st(), v = {first: p.first.trim(), last: p.last.trim(), grade: +p.grade, clubs: p.clubs, fields: p.fields};
      clean(v.first); clean(v.last);
      if (acct) return change('users/' + user.uid, v);
      await db.commit([['add', 'users/' + user.uid, {role: 'student', ...v, email: user.email, google: user.name, at: NOW, off: false}], ['remove', 'leaving/' + user.uid]]);
    },
    async join(page, {proof = '', notify = 'each', photo = ''}) {
      const {user, acct} = st(), id = user.uid;
      page = pick(page, PAGE);
      cleanPage(page);
      if (acct) await db.commit([['change', 'users/' + id, {first: page.first, last: page.last, proof, notify}], ['change', 'alumni/' + id, {...page, state: 'waiting'}]]);
      else await db.commit([['add', 'users/' + id, {role: 'alum', first: page.first, last: page.last, email: user.email, google: user.name, notify, proof, at: NOW, off: false}], ['add', 'alumni/' + id, {...page, state: 'waiting', live: false, thanks: 0, at: NOW}], ['remove', 'leaving/' + id]]);
      if (photo) await db.commit([['set', 'photos/' + id, {src: photo}]]);
    },
    notify: v => change('users/' + me(), {notify: v}),
    /* your page and account go right away. Requests and chats stay until a teacher erases them. */
    async leave() {
      await db.prove?.();
      const {acct, role} = st(), id = me(), ops = [['set', 'leaving/' + id, {at: NOW, name: acct ? name() : '', email: st().user.email}]];
      if (acct && !acct.off) ops.push(['remove', 'users/' + id]);
      if (role === 'alum') ops.push(['remove', 'alumni/' + id], ['remove', 'photos/' + id], ['remove', 'edits/' + id]);
      await db.commit(ops);
      await db.closeAccount();
    },

    /* ---------- an alum's page ---------- */
    openTo: v => change('alumni/' + me(), pick(v, ['open', 'cap', 'reply'])),
    takeBreak: on => change('alumni/' + me(), {state: on ? 'paused' : 'ok'}),
    async sendEdit(page, photo) {
      page = pick(page, PAGE);
      cleanPage(page);
      await db.commit([['set', 'edits/' + me(), {...page, at: NOW, ...(photo ? {photo} : {})}]]);
    },
    dropEdit: () => db.commit([['remove', 'edits/' + me()]]),

    /* ---------- requests ---------- */
    async ask(alum, {type, topic = '', msg, free = [], opp}) {
      const {acct, requests} = st(), id = me();
      msg = clean(msg);
      if (msg.length < 15) throw new Oops('Write at least a sentence.');
      if ((opp || type !== 'q') && !st().site.calls) throw new Oops('Calls and visits are off right now. Send a quick question instead.');
      const {day, month} = utc(), used = requests.map(r => r.id), n = [1, 2, 3, 4, 5].find(i => !used.includes(`${id}_${day}_${i}`));
      await heads(n ? 'request' : 'other', n ? `${id}_${day}_${n}` : '', msg);
      if (!n) throw new Oops("That's five requests today. You can send more tomorrow.");
      const rid = `${id}_${day}_${n}`, r = {from: id, fromName: shortName(acct), fromGrade: acct.grade, fromClubs: acct.clubs, to: alum.id, toName: `${alum.first} ${alum.last}`, type: opp ? 'opp' : type, topic, msg, status: 'sent', at: NOW, ...(free.length ? {free} : {}), ...(opp ? {opp: opp.id, oppTitle: opp.title} : {})};
      /* someone else may ask in the same second, so count again once if it's refused */
      for (let again = 0; ; again++) {
        const load = await db.get('load/' + alum.id), count = load && load.month === month ? load.n + 1 : 1;
        if (count > alum.cap) throw new Oops(`${alum.first} already has as many requests as they can answer this month. Try the Q&A board, or ask again next month.`);
        try { await db.commit([['add', 'requests/' + rid, r], ['set', 'load/' + alum.id, {month, n: count, last: rid}]]); return rid; } catch (e) { if (again) throw e; }
      }
    },
    seen: r => change('requests/' + r.id, {status: 'seen'}),
    async reply(r, text) { text = clean(text); if (text.length < 2) throw new Oops('Write a reply first.'); await change('requests/' + r.id, {status: 'replied', reply: text, replyAt: NOW}); },
    async offer(r, ms) { if (!st().site.calls) throw new Oops('Calls are off right now. You can still answer in writing.'); if (!(ms > Date.now())) throw new Oops('Pick a time that is still to come.'); await change('requests/' + r.id, {status: 'time', callAt: time(ms), replyAt: NOW}); },
    notNow: r => change('requests/' + r.id, {status: 'no'}),
    takeBack: r => change('requests/' + r.id, {status: 'canceled'}),
    async book(r, link) {
      const m = String(link).trim().match(/^(?:https?:\/\/)?(meet[.]google[.]com\/[a-z0-9-]+)/i);
      if (!m) throw new Oops('Paste a Google Meet link, like meet.google.com/abc-defg-hij.');
      await change('requests/' + r.id, {status: 'booked', link: 'https://' + m[1].toLowerCase(), by: st().user.email});
    },
    closeRequest: r => change('requests/' + r.id, {status: 'closed', by: st().user.email}),
    thank: a => db.commit([['add', `thanks/${a.id}_${me()}`, {from: me(), to: a.id, at: NOW}], ['change', 'alumni/' + a.id, {thanks: plus(1)}]]),

    /* ---------- chats ---------- */
    async invite({alum, request}) {
      const {acct, page, role, chats} = st(), id = me();
      const c = role === 'student' ? {student: id, studentName: shortName(acct), studentGrade: acct.grade, alum: alum.id, alumName: `${alum.first} ${alum.last}`} : {student: request.from, studentName: request.fromName, studentGrade: request.fromGrade, alum: id, alumName: `${page.first} ${page.last}`, req: request.id};
      const cid = `${c.student}_${c.alum}`, old = chats.find(x => x.id === cid), them = role === 'student' ? c.alumName.split(' ')[0] : c.studentName.split(' ')[0];
      if (old && ['asked', 'open'].includes(old.status)) return cid;
      if (old && old.status === 'stopped') throw new Oops('A teacher stopped this chat. Talk to them if you think that was a mistake.');
      if (old && old.endedBy !== id) throw new Oops(`${them} ended this one, so only ${them} can start it again.`);
      await db.commit([old ? ['change', 'chats/' + cid, {status: 'asked', by: id, at: NOW}] : ['add', 'chats/' + cid, {...c, by: id, status: 'asked', at: NOW}]]);
      return cid;
    },
    accept: c => change('chats/' + c.id, {status: 'open'}),
    refuse: c => change('chats/' + c.id, {status: 'no', endedBy: me()}),
    leaveChat: c => change('chats/' + c.id, {status: 'left', endedBy: me()}),
    async say(c, text) {
      text = clean(text);
      if (!text) return;
      await heads('chat', c.id, text);
      await db.commit([['add', `chats/${c.id}/messages/${newId()}`, {by: me(), text, at: NOW}], ['change', 'chats/' + c.id, {last: text.slice(0, 120), lastBy: me(), lastAt: NOW, [c.student === me() ? 'seenS' : 'seenA']: NOW}]]);
    },
    read: c => change('chats/' + c.id, {[c.student === me() ? 'seenS' : 'seenA']: NOW}),
    stopChat: c => change('chats/' + c.id, {status: 'stopped', endedBy: me()}),
    allowChat: c => change('chats/' + c.id, {status: 'open', endedBy: ''}),
    /* the words disappear for both people, and teachers keep a copy with the reports */
    removeMessage: (c, m) => db.commit([['change', `chats/${c.id}/messages/${m.id}`, {hidden: true, text: ''}], ['add', 'flags/' + newId(), {by: me(), byName: name(), kind: 'message', ref: c.id, why: m.text, at: NOW, done: true, doneBy: st().user.email}], ...(c.last && m.text.startsWith(c.last) ? [['change', 'chats/' + c.id, {last: ''}]] : [])]),

    /* ---------- the Q&A board ---------- */
    async post(text, topic) {
      text = clean(text);
      if (text.length < 10) throw new Oops('Write a little more, so alumni know what you mean.');
      /* this one is for a teacher, not for the whole school */
      if (sounds(text)) { await heads('other', 'board', text); return ''; }
      const id = newId();
      await db.commit([['add', 'questions/' + id, {text, topic, grade: st().acct.grade, state: st().site.checkQuestions ? 'waiting' : 'ok', same: 0, answers: 0, at: NOW}], ['add', 'askers/' + id, {uid: me(), name: shortName(st().acct), at: NOW}]]);
      return id;
    },
    same: q => db.commit([['add', `same/${q.id}_${me()}`, {q: q.id, uid: me()}], ['change', 'questions/' + q.id, {same: plus(1)}]]),
    async answer(q, text) {
      text = clean(text);
      if (text.length < 2) throw new Oops('Write an answer first.');
      const p = st().page;
      await db.commit([['add', 'answers/' + newId(), {q: q.id, by: me(), name: `${p.first} ${p.last}`, cls: p.cls, text, at: NOW, hidden: false}], ['change', 'questions/' + q.id, {answers: plus(1)}]]);
    },
    okQuestion: q => change('questions/' + q.id, {state: 'ok'}),
    noQuestion: q => change('questions/' + q.id, {state: 'no'}),
    hideAnswer: a => db.commit([['change', 'answers/' + a.id, {hidden: true}], ['change', 'questions/' + a.q, {answers: plus(-1)}]]),

    /* ---------- opportunities and events ---------- */
    async postOpp(o) {
      if (!st().site.calls) throw new Oops('Posting is off right now.');
      clean(o.desc);
      const p = st().page;
      await db.commit([['add', 'opps/' + newId(), {...o, by: me(), byName: `${p.first} ${p.last}`, state: 'waiting', at: NOW}]]);
    },
    setOpp: (o, state) => change('opps/' + o.id, {state}),
    going: (e, yes) => db.commit([yes ? ['set', `going/${e.id}_${me()}`, {event: e.id, uid: me(), name: name()}] : ['remove', `going/${e.id}_${me()}`]]),
    addEvent: e => db.commit([['add', 'events/' + newId(), {...e, when: time(e.when)}]]),
    dropEvent: e => db.commit([['remove', 'events/' + e.id]]),

    /* ---------- teachers ---------- */
    okPage: a => db.commit([['change', 'alumni/' + a.id, {state: 'ok', live: true}], checked(a.id)]),
    noPage: (a, why) => db.commit([['change', 'alumni/' + a.id, {state: 'no', live: false}], checked(a.id, why)]),
    okEdit: e => db.commit([['change', 'alumni/' + e.id, pick(e, PAGE)], checked(e.id), ...(e.photo ? [['set', 'photos/' + e.id, {src: e.photo}]] : []), ['remove', 'edits/' + e.id]]),
    noEdit: (e, why) => db.commit([checked(e.id, why), ['remove', 'edits/' + e.id]]),
    settings: v => db.commit([['set', 'site/settings', {...st().site, ...v}]]),
    pause: (u, off) => db.commit([['change', 'users/' + u.id, {off}], off ? ['set', 'blocked/' + u.email, {by: st().user.email, at: NOW}] : ['remove', 'blocked/' + u.email]]),
    async addTeacher(mail, who) {
      mail = mail.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+[.][^\s@]+$/.test(mail)) throw new Oops('Enter an email like name@example.com.');
      await db.commit([['add', 'teachers/' + mail, {name: who.trim(), by: st().user.email, at: NOW}]]);
    },
    dropTeacher: t => db.commit([['remove', 'teachers/' + t.id]]),
    flagDone: f => change('flags/' + f.id, {done: true, doneBy: st().user.email}),
    async report(kind, ref, why) {
      if (why.trim().length < 3) throw new Oops('Say a little about what happened.');
      await db.commit([['add', 'flags/' + newId(), {by: me(), byName: name(), kind, ref: String(ref).slice(0, 200), why: why.trim(), at: NOW, done: false}]]);
    },
    /* everything one person ever wrote, gone for good */
    async erase(uid) {
      const ops = new Map(), gone = p => ops.set(p, ['remove', p]), get = (f, w) => db.fetch(f, w);
      for (const f of ['users', 'alumni', 'edits', 'photos', 'load', 'leaving']) gone(`${f}/${uid}`);
      const [t1, t2, r1, r2, c1, c2, asked, same, said, opps, going, flags] = await Promise.all([get('thanks', {from: uid}), get('thanks', {to: uid}), get('requests', {from: uid}), get('requests', {to: uid}), get('chats', {student: uid}), get('chats', {alum: uid}), get('askers', {uid}), get('same', {uid}), get('answers', {by: uid}), get('opps', {by: uid}), get('going', {uid}), get('flags', {by: uid})]);
      [...t1, ...t2].forEach(x => gone('thanks/' + x.id)); [...r1, ...r2].forEach(x => gone('requests/' + x.id));
      for (const c of [...c1, ...c2]) { (await get(`chats/${c.id}/messages`)).forEach(m => gone(`chats/${c.id}/messages/${m.id}`)); gone('chats/' + c.id); (await get('flags', {ref: c.id})).forEach(f => gone('flags/' + f.id)); }
      for (const q of asked) { gone('questions/' + q.id); gone('askers/' + q.id); (await get('answers', {q: q.id})).forEach(a => gone('answers/' + a.id)); (await get('same', {q: q.id})).forEach(s => gone('same/' + s.id)); }
      for (const a of said) if (!ops.has('answers/' + a.id)) { gone('answers/' + a.id); if (!a.hidden) ops.set('n' + a.id, ['change', 'questions/' + a.q, {answers: plus(-1)}]); }
      same.forEach(x => gone('same/' + x.id)); opps.forEach(x => gone('opps/' + x.id)); going.forEach(x => gone('going/' + x.id)); flags.forEach(x => gone('flags/' + x.id));
      const all = [...ops.values()].filter(o => o[0] === 'remove' || !ops.has(o[1]));
      for (let i = 0; i < all.length; i += 400) await db.commit(all.slice(i, i + 400));
      return all.length;
    },
    /* a plain list of who wrote what to whom, for the school's records */
    async records() {
      const [reqs, chats] = await Promise.all([db.fetch('requests'), db.fetch('chats')]), rows = [];
      for (const r of reqs) { rows.push([r.at, 'Request', r.fromName, r.toName, (r.topic ? r.topic + ': ' : '') + r.msg]); if (r.reply) rows.push([r.replyAt, 'Reply', r.toName, r.fromName, r.reply]); }
      for (const c of chats) for (const m of await db.fetch(`chats/${c.id}/messages`)) rows.push([m.at, 'Chat', m.by === c.student ? c.studentName : c.alumName, m.by === c.student ? c.alumName : c.studentName, m.hidden ? '(removed by a teacher)' : m.text]);
      /* a cell that starts with = + - or @ could run as a formula in a spreadsheet, so it gets a quote in front */
      const cell = v => '"' + String(v ?? '').replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""') + '"';
      return [['When', 'Kind', 'From', 'To', 'Text'], ...rows.sort((a, b) => a[0] - b[0]).map(([t, ...x]) => [new Date(t).toLocaleString('en-US'), ...x])].map(r => r.map(cell).join(',')).join('\r\n');
    }
  };
  return A;
}
