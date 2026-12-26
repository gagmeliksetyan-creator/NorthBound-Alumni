/* Finding alumni by what people really type: "nurse" finds nursing, "bc" finds Boston College, little words are skipped.
   It doesn't touch the page, so firebase/tests/find.test.mjs can check it. */
import {FIELD, STATUS} from './lists.js';

export const norm = s => String(s ?? '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const SMALL = new Set('a an the i im to in at of for from who whos do did does how is are was be become becoming my me with and or about on it what can someone anyone somebody people alumni alum went go goes going get getting into want know knows like as aid school schools'.split(' '));
/* words that don't start the same way but mean the same thing here: what's typed, then what else to look for */
const ALSO = {
  nurse: 'nursing', nursing: 'nurse', doctor: 'medical pediatric physician', physician: 'medical pediatric', surgeon: 'medical', medicine: 'medical pediatric',
  lawyer: 'law', attorney: 'law', legal: 'law', politics: 'government', politician: 'government',
  programmer: 'software coding computer', programming: 'software coding computer', coder: 'software coding computer', coding: 'software computer', developer: 'software',
  teacher: 'teaching', teaching: 'teacher', education: 'teacher teaching', scientist: 'science research', biology: 'science', chemistry: 'science', physics: 'science',
  musician: 'music', singer: 'music', movie: 'film video', filmmaker: 'film video', tv: 'media', writer: 'writing journalism', writing: 'journalism', reporter: 'journalism', artist: 'arts', actor: 'theater film', acting: 'theater film',
  army: 'rotc military', navy: 'rotc military', marines: 'rotc military', soldier: 'rotc military', veteran: 'military',
  fafsa: 'paying scholarship', financial: 'paying scholarship', scholarship: 'paying', loan: 'paying', money: 'paying', afford: 'paying',
  accountant: 'finance', accounting: 'finance', banker: 'finance', banking: 'finance', investing: 'finance', entrepreneur: 'founder',
  plumber: 'trades apprentice', carpenter: 'trades apprentice', mechanic: 'trades apprentice', welder: 'trades apprentice', construction: 'trades apprentice'
};
const also = t => Object.entries(ALSO).flatMap(([k, v]) => k === t || (t.length > 3 && k.startsWith(t)) ? v.split(' ') : []);
/* electrician and electrical, therapist and therapy */
const near = (t, w) => { let n = 0; while (n < t.length && t[n] === w[n]) n++; return n > 5 && t.length - n < 5 && w.length - n < 5; };
const says = a => [a.first, a.last, a.now, a.sub, FIELD[a.field], STATUS[a.status], a.clubs.join(' '), a.ask.join(' '), a.note, a.path.map(p => p.where + ' ' + p.what).join(' '), 'class of ' + a.cls].join(' ');
/* bhcc, nyu: the first letters of a school or a job, in a row */
const letters = a => [a.now, a.sub, ...a.path.map(p => p.where)].map(s => norm(s).replace(/ class of .*/, '').split(' ').map(w => w[0]).join(''));

/* what people around here call these schools */
const NICK = {bc: 'boston college', bu: 'boston university', nu: 'northeastern', neu: 'northeastern', umb: 'umass boston'};

const typed = q => { const t = norm(q).split(' ').filter(Boolean), big = t.filter(w => !SMALL.has(w)); return big.length ? big : t; };
const has = (a, t, short) => {
  if (NICK[t]) { const s = ` ${norm(says(a))} `; return s.includes(` ${t} `) || s.includes(` ${NICK[t]} `); }
  const one = t.length > 4 ? t.replace(/s$/, '') : t, look = [t, one, ...also(one)], w = norm(says(a)).split(' ');
  return w.some(x => look.some(l => x.startsWith(l)) || near(one, x)) || (short && t.length > 1 && letters(a).some(l => l.includes(t)));
};
/* how well people's topics and jobs fit a question's topic. Loose words, and words lots of them use, don't count. */
const LOOSE = new Set('major majors college colleges work working thinking year years first big small state starting regular your while family paid balancing classes building jobs job train'.split(' '));
export function fits(all, topic) {
  const score = new Map(), list = all.map(a => ({...a, note: '', clubs: [], path: []}));
  typed(topic).filter(w => w.length > 2 && !LOOSE.has(w)).forEach(w => { const l = list.filter(a => has(a, w)); if (l.length <= Math.max(3, list.length / 4)) l.forEach(a => score.set(a.id, (score.get(a.id) || 0) + 1)); });
  return score;
}
/* everyone who matches every word. Initials only count when nothing else turns up. */
export function find(list, q) {
  const t = typed(q); if (!t.length) return list;
  const hit = list.filter(a => t.every(w => has(a, w)));
  return hit.length ? hit : list.filter(a => t.every(w => has(a, w, true)));
}
