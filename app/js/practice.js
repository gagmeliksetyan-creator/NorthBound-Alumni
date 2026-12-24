/* Practice mode. Everything stays in this browser, and other tabs and phones on the same page hear about changes right away. */
import {seed, STUDENTS, ALUMNI, WAITING, TEACHER, mail} from './people.js';

const KEEP = 21 * 864e5;
let KEY = 'northbound-practice-1';
const PEOPLE = [
  ...STUDENTS.map(s => ({uid: s.id, name: `${s.first} ${s.last}`, email: mail(s)})),
  ...[...ALUMNI, ...WAITING].map(a => ({uid: a.id, name: `${a.first} ${a.last}`, email: mail(a)})),
  {uid: TEACHER.id, name: TEACHER.name, email: TEACHER.email}
];
export const person = uid => PEOPLE.find(p => p.uid === uid) || made().find(p => p.uid === uid) || null;
const made = () => { try { return JSON.parse(localStorage.getItem(KEY + '-made') || '[]'); } catch (e) { return []; } };
/* someone new, to try signing up */
export function makePerson(name, school) {
  const uid = 'new-' + Math.random().toString(36).slice(2, 8), p = {uid, name, email: name.toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '') + '.' + uid.slice(4) + (school ? '@school.example' : '@home.example')};
  try { localStorage.setItem(KEY + '-made', JSON.stringify([...made().slice(-20), p])); } catch (e) {}
  return p;
}

/* room: a separate set of data, so the side-by-side page never touches what you did on your own */
export function open({as = '', framed = false, room = ''} = {}) {
  if (room) KEY += '-' + room;
  const tab = Math.random().toString(36).slice(2), heard = new Set(), live = new Set(), userFns = new Set();
  let n = 0, docs = {}, born = 0, user = null;
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && v.docs && Date.now() - v.born < KEEP ? v : null; } catch (e) { return null; } };
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({born, docs})); } catch (e) {} };
  const start = () => { const v = read(); if (v) ({docs, born} = v); else { docs = seed(); born = Date.now(); keep(); } };
  start();

  const put = v => {
    if (Array.isArray(v)) return v.map(put);
    if (v && typeof v === 'object') return v.$ === 'now' ? Date.now() : v.$ === 'time' ? v.ms : v.$ ? v : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, put(x)]));
    return v;
  };
  function apply(ops) {
    for (const [verb, path, data] of ops) {
      if (verb === 'remove') { delete docs[path]; continue; }
      const was = verb === 'change' ? docs[path] : null;
      if (verb === 'change' && !was) continue;
      const next = {...(was || {})};
      for (const [k, v] of Object.entries(data)) next[k] = v && v.$ === 'plus' ? (next[k] || 0) + v.n : v;
      docs[path] = next;
    }
    tell();
  }
  const row = path => docs[path] ? {id: path.slice(path.lastIndexOf('/') + 1), ...docs[path]} : null;
  function rows(folder, where = {}, {by, latest} = {}) {
    const out = [], pre = folder + '/';
    for (const path in docs) if (path.startsWith(pre) && !path.includes('/', pre.length) && Object.entries(where).every(([k, v]) => docs[path][k] === v)) out.push(row(path));
    if (by) out.sort((a, b) => a[by] - b[by]);
    return latest ? out.slice(-latest) : out;
  }
  const tell = () => live.forEach(w => { const v = JSON.stringify(w.read()); if (v !== w.last) { w.last = v; w.fn(JSON.parse(v)); } });
  const add = (read, fn) => { const w = {read, fn, last: undefined}; live.add(w); Promise.resolve().then(() => { if (live.has(w) && w.last === undefined) { w.last = JSON.stringify(read()); fn(JSON.parse(w.last)); } }); return () => live.delete(w); };

  /* tell the other tabs, and the page around us when three phones share one screen */
  const line = typeof BroadcastChannel === 'function' ? (() => { try { return new BroadcastChannel(KEY); } catch (e) { return null; } })() : null;
  const send = m => { m = {northbound: KEY, from: tab, n: ++n, ...m}; try { line?.postMessage(m); } catch (e) {} if (window.parent !== window) window.parent.postMessage(m, '*'); };
  const hear = m => {
    if (!m || m.northbound !== KEY || m.from === tab || heard.has(m.from + m.n)) return;
    heard.add(m.from + m.n);
    if (m.fresh) { docs = m.fresh.docs; born = m.fresh.born; keep(); location.reload(); return; }
    if (m.ops) { apply(m.ops); keep(); }
  };
  if (line) line.onmessage = e => hear(e.data);
  window.addEventListener('message', e => { if (e.source === window.parent) hear(e.data); });

  const who = uid => { user = uid ? person(uid) : null; if (!framed) try { user ? sessionStorage.setItem(KEY + '-me', user.uid) : sessionStorage.removeItem(KEY + '-me'); } catch (e) {} userFns.forEach(f => f(user)); };
  return {
    practice: true, school: 'school.example',
    onUser(fn) { userFns.add(fn); Promise.resolve().then(() => { if (!user) { let last = ''; if (!framed) try { last = sessionStorage.getItem(KEY + '-me') || ''; } catch (e) {} user = person(as || last); } fn(user); }); },
    signIn: async uid => who(uid),
    signOut: async () => who(''),
    closeAccount: async () => who(''),
    get: async path => row(path),
    watch: (path, fn) => add(() => row(path), fn),
    list: (folder, where, fn, bad, opt) => add(() => rows(folder, where, opt), fn),
    fetch: async (folder, where, opt) => rows(folder, where, opt),
    async commit(ops) {
      for (const [verb, path] of ops) { if (verb === 'add' && docs[path]) throw new Error('taken'); if (verb === 'change' && !docs[path]) throw new Error('gone'); }
      const done = ops.map(([v, p, d]) => v === 'remove' ? [v, p] : [v, p, put(d)]);
      apply(done); keep(); send({ops: done});
    },
    startOver() { docs = seed(); born = Date.now(); keep(); try { localStorage.removeItem(KEY + '-made'); } catch (e) {} send({fresh: {docs, born}}); }
  };
}
