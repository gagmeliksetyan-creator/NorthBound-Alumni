/* Tries to break the access rules, the way a stranger, a student or an alum might.
   Runs against Google's test database on your own computer. No real accounts or data.
   node rules.test.mjs [path to firestore.rules] */
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, collection, query, where, writeBatch, serverTimestamp as now, increment, Timestamp, setLogLevel } from 'firebase/firestore';
setLogLevel('silent');

/* made-up addresses only, so the school's ending is swapped for one that can't exist */
const rules = readFileSync(process.argv[2] || new URL('../firestore.rules', import.meta.url), 'utf8').replace("'[^@]+@newton[.]k12[.]ma[.]us'", "'[^@]+@school[.]example'");
const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8180').split(':');
const env = await initializeTestEnvironment({projectId: 'demo-rules', firestore: {rules, host, port: +port}});
let good = 0; const bad = [];
const yes = (what, p) => assertSucceeds(p).then(() => good++, e => bad.push('SHOULD WORK: ' + what + ' (' + String(e.message).slice(0, 160).replace(/\s+/g, ' ') + ')'));
const no = (what, p) => assertFails(p).then(() => good++, () => bad.push('SHOULD BE REFUSED: ' + what));

const SCHOOL = '@school.example', as = (id, email, ok = true) => env.authenticatedContext(id, {email, email_verified: ok, name: 'Google ' + id}).firestore();
const jordan = as('jordan', 'jordan' + SCHOOL), sam = as('sam', 'sam' + SCHOOL), maya = as('maya', 'maya@home.example'), ethan = as('ethan', 'ethan@home.example'), devon = as('devon', 'devon@home.example');
const teach = as('teach', 'teacher' + SCHOOL), stranger = as('stranger', 'stranger@home.example'), fake = as('fake', 'fake' + SCHOOL, false), out = env.unauthenticatedContext().firestore();
const d = new Date(), DAY = [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()].join('-'), MONTH = [d.getUTCFullYear(), d.getUTCMonth() + 1].join('-');
const kid = (first, last, grade = 11, google = 'Google ' + first.toLowerCase()) => ({role: 'student', first, last, grade, clubs: ['Soccer'], fields: [], email: first.toLowerCase() + SCHOOL, google, at: now(), off: false});
const grad = (first, last, google = 'Google ' + first.toLowerCase()) => ({role: 'alum', first, last, email: first.toLowerCase() + '@home.example', google, proof: 'Mr. Smith, math', at: now(), off: false});
const page = (first, last, o = {}) => ({first, last, cls: 2020, status: 'college', now: 'Finance at Boston College', sub: '', field: 'business', clubs: ['Soccer'], ask: ['Essays'], note: 'Ask me anything.', path: [{w: '2016', where: 'Newton North', what: 'Soccer'}], open: ['q', 'call', 'chat'], cap: 2, reply: 'within a day', thumb: '', state: 'waiting', live: false, thanks: 0, at: now(), ...o});
const god = f => env.withSecurityRulesDisabled(c => f(c.firestore()));
const reset = () => env.clearFirestore().then(() => god(async db => {
  const b = writeBatch(db);
  b.set(doc(db, 'teachers/teacher' + SCHOOL), {name: 'T', by: 'owner', at: now()});
  b.set(doc(db, 'site/settings'), {chats: true, checkQuestions: true, signups: true, calls: true});
  for (const [id, u] of [['jordan', kid('Jordan', 'Lee')], ['sam', kid('Sam', 'Rivera', 12)], ['maya', grad('Maya', 'Okafor')], ['ethan', grad('Ethan', 'Park')], ['devon', grad('Devon', 'Clarke')]]) b.set(doc(db, 'users/' + id), u);
  b.set(doc(db, 'alumni/maya'), page('Maya', 'Okafor', {state: 'ok', live: true}));
  b.set(doc(db, 'alumni/ethan'), page('Ethan', 'Park', {state: 'ok', live: true, cap: 999, open: ['q']}));
  b.set(doc(db, 'alumni/devon'), page('Devon', 'Clarke'));
  await b.commit();
}));
const ask = (db, from, to, n = 1, o = {}, loadN = 1, extra = {}) => {
  const who = {jordan: ['Jordan L.', 11], sam: ['Sam R.', 12], oddkid: ['Oddkid X.', 11]}[from], name = {maya: 'Maya Okafor', ethan: 'Ethan Park', devon: 'Devon Clarke'}[to], id = `${from}_${DAY}_${n}`, b = writeBatch(db);
  b.set(doc(db, 'requests/' + id), {from, fromName: who[0], fromGrade: who[1], fromClubs: ['Soccer'], to, toName: name, type: 'q', topic: 'Essays', msg: 'What do you wish you knew about essays?', status: 'sent', at: now(), ...o});
  if (loadN) b.set(doc(db, 'load/' + to), {month: MONTH, n: loadN, last: id, ...extra});
  return b.commit();
};
const R = n => `requests/jordan_${DAY}_${n}`;
const chat = (o = {}) => ({student: 'jordan', studentName: 'Jordan L.', studentGrade: 11, alum: 'maya', alumName: 'Maya Okafor', by: 'jordan', status: 'asked', at: now(), ...o});
const say = (db, by, text, id = 'jordan_maya') => { const b = writeBatch(db); b.set(doc(collection(db, `chats/${id}/messages`)), {by, text, at: now()}); b.update(doc(db, 'chats/' + id), {last: text.slice(0, 80), lastBy: by, lastAt: now()}); return b.commit(); };

/* ---------- getting in ---------- */
await reset();
await no('signed out: read the alumni', getDocs(query(collection(out, 'alumni'), where('live', '==', true))));
await no('signed out: read a chat', getDoc(doc(out, 'chats/jordan_maya')));
await no('email never confirmed: make an account', setDoc(doc(fake, 'users/fake'), {...kid('Fake', 'X')}));
await no('personal Gmail: become a student', setDoc(doc(stranger, 'users/stranger'), {...kid('Stranger', 'X'), email: 'stranger@home.example'}));
await no('personal Gmail with a school email typed in', setDoc(doc(stranger, 'users/stranger'), kid('Stranger', 'X')));
await yes('school account: become a student', setDoc(doc(as('new1', 'nina' + SCHOOL), 'users/new1'), kid('Nina', 'Q', 9, 'Google new1')));
await no('become a teacher by saying so', setDoc(doc(as('new2', 'zed' + SCHOOL), 'users/new2'), {...kid('Zed', 'Q', 11, 'Google new2'), role: 'teacher'}));
await no('add yourself to the teacher list', setDoc(doc(jordan, 'teachers/jordan' + SCHOOL), {name: 'J', by: 'jordan' + SCHOOL, at: now()}));
await no('make an account for someone else', setDoc(doc(jordan, 'users/other'), kid('Other', 'X')));
await no('school account: sign up as an alum', setDoc(doc(as('new3', 'kay' + SCHOOL), 'users/new3'), {...grad('Kay', 'X', 'Google new3'), email: 'kay' + SCHOOL}));
await no('hide the name on your Google account', setDoc(doc(as('new6', 'nina' + SCHOOL), 'users/new6'), kid('Nina', 'Q', 9, 'Somebody Else')));
await no('grade 8', setDoc(doc(as('new4', 'lil' + SCHOOL), 'users/new4'), kid('Lil', 'X', 8, 'Google new4')));
await no('extra hidden field on an account', setDoc(doc(as('new5', 'mo' + SCHOOL), 'users/new5'), {...kid('Mo', 'X', 11, 'Google new5'), admin: true}));
await no('no account yet: read the alumni', getDocs(query(collection(stranger, 'alumni'), where('live', '==', true))));
await yes('student: read your own account', getDoc(doc(jordan, 'users/jordan')));
await no("student: read another student's account", getDoc(doc(jordan, 'users/sam')));
await no("student: read an alum's account and email", getDoc(doc(jordan, 'users/maya')));
await no("alum: read a student's account and email", getDoc(doc(maya, 'users/jordan')));
await yes('teacher: read an account', getDoc(doc(teach, 'users/jordan')));
await no('student: list every account', getDocs(collection(jordan, 'users')));
await no('student: turn into an alum', updateDoc(doc(jordan, 'users/jordan'), {role: 'alum'}));
await yes('student: change interests', updateDoc(doc(jordan, 'users/jordan'), {clubs: ['DECA', 'Soccer'], grade: 12}));
await yes('teacher: add a teacher', setDoc(doc(teach, 'teachers/two' + SCHOOL), {name: 'Two', by: 'teacher' + SCHOOL, at: now()}));
await no('teacher: remove yourself by accident', deleteDoc(doc(teach, 'teachers/teacher' + SCHOOL)));
await no('student: change the safety settings', setDoc(doc(jordan, 'site/settings'), {chats: true, checkQuestions: false, signups: true, calls: true}));

/* ---------- alumni pages ---------- */
await reset();
{ const b = writeBatch(stranger); b.set(doc(stranger, 'users/stranger'), grad('Stranger', 'X')); b.set(doc(stranger, 'alumni/stranger'), page('Stranger', 'X')); await yes('sign up as an alum', b.commit()); }
await no('alum: approve yourself', updateDoc(doc(stranger, 'alumni/stranger'), {state: 'ok', live: true}));
{ const s2 = as('s2', 's2@home.example'), b = writeBatch(s2); b.set(doc(s2, 'users/s2'), {...grad('S', 'X', 'Google s2'), email: 's2@home.example'}); b.set(doc(s2, 'alumni/s2'), page('S', 'X', {state: 'ok', live: true})); await no('alum: sign up already approved', b.commit()); }
await no('student: make an alum page', setDoc(doc(jordan, 'alumni/jordan'), page('Jordan', 'Lee')));
await no('student: see an alum who is still waiting', getDoc(doc(jordan, 'alumni/devon')));
await no('student: list everyone, waiting ones too', getDocs(collection(jordan, 'alumni')));
await yes('student: list approved alumni', getDocs(query(collection(jordan, 'alumni'), where('live', '==', true))));
await no('waiting alum: see other alumni', getDocs(query(collection(devon, 'alumni'), where('live', '==', true))));
await yes('waiting alum: fix your page', updateDoc(doc(devon, 'alumni/devon'), {now: 'Physical therapist', cls: 2019}));
await yes('waiting alum: retired', updateDoc(doc(devon, 'alumni/devon'), {status: 'other', now: 'Retired, nurse for 30 years', sub: ''}));
await no('phone number in your path', updateDoc(doc(devon, 'alumni/devon'), {path: [{w: '2024', where: 'Clinic', what: 'call 617-555-0142'}]}));
await no('phone number in a page note', updateDoc(doc(devon, 'alumni/devon'), {note: 'Call me at 617-555-0142'}));
await yes('teacher: say not yet, and why', (() => { const b = writeBatch(teach); b.update(doc(teach, 'alumni/devon'), {state: 'no', live: false}); b.update(doc(teach, 'users/devon'), {why: 'Which teachers would remember you?', checkedBy: 'teacher' + SCHOOL, checkedAt: now()}); return b.commit(); })());
await no('teacher: put a note on the page, where every student could read it', updateDoc(doc(teach, 'alumni/maya'), {why: 'Please fix your photo.'}));
await no('teacher: put your own email on the page', updateDoc(doc(teach, 'alumni/maya'), {checkedBy: 'teacher' + SCHOOL}));
await no("teacher: sign a note with someone else's name", updateDoc(doc(teach, 'users/devon'), {why: 'Hello', checkedBy: 'other' + SCHOOL, checkedAt: now()}));
await no('teacher: change how someone wrote their own name', updateDoc(doc(teach, 'users/devon'), {first: 'Dev'}));
await no('alum: change the note a teacher left', updateDoc(doc(devon, 'users/devon'), {why: ''}));
await no('alum: say a teacher checked you', updateDoc(doc(maya, 'users/maya'), {checkedBy: 'teacher' + SCHOOL, checkedAt: now()}));
await no('sign up already checked', setDoc(doc(as('new7', 'new7@home.example'), 'users/new7'), {...grad('New', 'X', 'Google new7'), email: 'new7@home.example', checkedBy: 'teacher' + SCHOOL}));
await no("student: read a teacher's note about an alum", getDoc(doc(jordan, 'users/devon')));
await yes('alum: read the note', getDoc(doc(devon, 'users/devon')));
await yes('alum: say who remembers you, with a note already there', updateDoc(doc(devon, 'users/devon'), {proof: 'Coach Lee'}));
await no('student: see someone a teacher said no to', getDoc(doc(jordan, 'alumni/devon')));
await yes('alum: fix it and send it again', updateDoc(doc(devon, 'alumni/devon'), {state: 'waiting', note: 'Coach Lee will remember me.'}));
await yes('teacher: approve', (() => { const b = writeBatch(teach); b.update(doc(teach, 'alumni/devon'), {state: 'ok', live: true}); b.update(doc(teach, 'users/devon'), {why: '', checkedBy: 'teacher' + SCHOOL, checkedAt: now()}); return b.commit(); })());
await yes('student: now sees them', getDoc(doc(jordan, 'alumni/devon')));
await no('approved alum: change the words without a teacher', updateDoc(doc(maya, 'alumni/maya'), {now: 'Something else'}));
await yes('approved alum: send the change to a teacher', setDoc(doc(maya, 'edits/maya'), (({state, live, thanks, ...p}) => p)(page('Maya', 'Okafor', {now: 'Banker in New York'}))));
await no("student: read someone's unapproved change", getDoc(doc(jordan, 'edits/maya')));
await yes('approved alum: take a break', updateDoc(doc(maya, 'alumni/maya'), {state: 'paused'}));
await no('approved alum: give yourself thank-yous', updateDoc(doc(maya, 'alumni/maya'), {thanks: 99}));
await no("alum: edit someone else's page", updateDoc(doc(maya, 'alumni/ethan'), {cap: 5}));
const JPG = 'data:image/jpeg;base64,' + 'A'.repeat(40000);
await yes('waiting alum: add a photo', (async () => { await god(db => updateDoc(doc(db, 'alumni/devon'), {state: 'waiting', live: false})); return setDoc(doc(devon, 'photos/devon'), {src: JPG}); })());
await no('photo that is really a web link', setDoc(doc(devon, 'photos/devon'), {src: 'https://example.com/a.jpg'}));
await no('photo that is far too big', setDoc(doc(devon, 'photos/devon'), {src: JPG + 'A'.repeat(60000)}));
await no('approved alum: swap the photo without a teacher', setDoc(doc(maya, 'photos/maya'), {src: JPG}));
await no('student: see the photo of someone waiting', getDoc(doc(jordan, 'photos/devon')));
{ const t = db => { const b = writeBatch(db); b.set(doc(db, 'thanks/ethan_jordan'), {from: 'jordan', to: 'ethan', at: now()}); b.update(doc(db, 'alumni/ethan'), {thanks: increment(1)}); return b.commit(); };
  await yes('student: say thanks', t(jordan)); await no('student: say thanks twice', t(jordan)); }
await no('student: add thanks without the note', updateDoc(doc(sam, 'alumni/ethan'), {thanks: increment(1)}));
await god(db => setDoc(doc(db, 'site/settings'), {chats: true, checkQuestions: true, signups: false, calls: true}));
{ const s3 = as('s3', 's3@home.example'), b = writeBatch(s3); b.set(doc(s3, 'users/s3'), {...grad('S', 'X', 'Google s3'), email: 's3@home.example'}); b.set(doc(s3, 'alumni/s3'), page('S', 'X')); await no('sign up while a teacher has sign-ups turned off', b.commit()); }

/* ---------- requests ---------- */
await reset();
await yes('student: ask an alum', ask(jordan, 'jordan', 'maya'));
await no('ask without it being counted', ask(jordan, 'jordan', 'maya', 2, {}, 0));
await no('ask with a wrong count', ask(jordan, 'jordan', 'maya', 2, {}, 1));
await yes('a second one', ask(jordan, 'jordan', 'maya', 2, {}, 2));
await no('a third, when the alum said two a month', ask(jordan, 'jordan', 'maya', 3, {}, 3));
await yes('student: see how busy an alum is', getDoc(doc(jordan, 'load/ethan')));
await yes('alum: see how busy you are', getDoc(doc(ethan, 'load/ethan')));
await no('alum: see which student last wrote to a different alum', getDoc(doc(maya, 'load/ethan')));
await no('raise the count without asking anything', setDoc(doc(jordan, 'load/ethan'), {month: MONTH, n: 1, last: 'nothing'}));
await no('ask an alum nobody approved', ask(jordan, 'jordan', 'devon', 3));
await no('ask for something they are not open to', ask(jordan, 'jordan', 'ethan', 3, {type: 'call'}));
await no('pretend to be another student', ask(jordan, 'jordan', 'ethan', 3, {fromName: 'Sam R.'}));
await no("send it from someone else's account", ask(sam, 'jordan', 'ethan', 3));
await no('wrong grade', ask(jordan, 'jordan', 'ethan', 3, {fromGrade: 12}));
for (const [what, msg] of [['a phone number', 'You can text me at 617 555 0142 any time'], ['a phone number with dots', 'text me: 617.555.0142 any time ok'], ['ten digits in a row', 'my number is 6175550142 thanks!'], ['an email address', 'write to jordan.lee@home.example please'], ['a social handle', 'my insta is @jordanlee23 add me'], ['a handle on a new line', 'add me here\n@jordanlee23 ok thanks'], ['a link', 'look at https://example.com/me please'], ['a www link', 'look at WWW.example.com/me please']]) await no('a message with ' + what, ask(jordan, 'jordan', 'ethan', 3, {msg}));
await yes('a message with normal numbers', ask(jordan, 'jordan', 'ethan', 3, {msg: 'I got a 1450 and a 3.9 in 2026, and practice is 3 to 5. Is that enough?'}));
await no('a request with a made-up number', ask(jordan, 'jordan', 'ethan', 9, {}, 2));
await no("yesterday's or tomorrow's slot", (() => { const b = writeBatch(jordan), id = 'jordan_2020-1-1_1'; b.set(doc(jordan, 'requests/' + id), {from: 'jordan', fromName: 'Jordan L.', fromGrade: 11, fromClubs: ['Soccer'], to: 'ethan', toName: 'Ethan Park', type: 'q', topic: '', msg: 'What do you wish you knew?', status: 'sent', at: now()}); b.set(doc(jordan, 'load/ethan'), {month: MONTH, n: 2, last: id}); return b.commit(); })());
await no("read someone else's request", getDoc(doc(sam, R(1))));
await no("alum: read a request to someone else", getDoc(doc(ethan, R(1))));
await yes('alum: read a request to you', getDoc(doc(maya, R(1))));
await yes('alum: list your requests', getDocs(query(collection(maya, 'requests'), where('to', '==', 'maya'))));
await no('student: list every request', getDocs(collection(jordan, 'requests')));
await yes('teacher: list every request', getDocs(collection(teach, 'requests')));
await no('student: write the reply yourself', updateDoc(doc(jordan, R(1)), {status: 'replied', reply: 'Yes!', replyAt: now()}));
await yes('alum: open it', updateDoc(doc(maya, R(1)), {status: 'seen'}));
await no('alum: reply with a phone number', updateDoc(doc(maya, R(1)), {status: 'replied', reply: 'Call me: (617) 555-0142', replyAt: now()}));
await no("alum: change the student's words", updateDoc(doc(maya, R(1)), {msg: 'Something they never said'}));
await yes('alum: reply', updateDoc(doc(maya, R(1)), {status: 'replied', reply: 'Start in August. I rewrote mine six times.', replyAt: now()}));
await no('alum: change a reply later', updateDoc(doc(maya, R(1)), {status: 'replied', reply: 'Never mind', replyAt: now()}));
await no('student: delete a request', deleteDoc(doc(jordan, R(1))));
await yes('student: take one back', updateDoc(doc(jordan, R(2)), {status: 'canceled'}));
await no('alum: answer one that was taken back', updateDoc(doc(maya, R(2)), {status: 'replied', reply: 'Hello', replyAt: now()}));
{ await reset(); await yes('student: ask for a call', ask(jordan, 'jordan', 'maya', 1, {type: 'call', free: ['Weekends']}));
  const later = Timestamp.fromMillis(Date.now() + 3 * 864e5);
  await no('alum: a call in the past', updateDoc(doc(maya, R(1)), {status: 'time', callAt: Timestamp.fromMillis(Date.now() - 1e6), replyAt: now()}));
  await yes('alum: offer a time', updateDoc(doc(maya, R(1)), {status: 'time', callAt: later, replyAt: now()}));
  await no('alum: set up the call without a teacher', updateDoc(doc(maya, R(1)), {status: 'booked', link: 'https://meet.google.com/abc-defg-hij'}));
  await no('teacher: a link that is not Google Meet', updateDoc(doc(teach, R(1)), {status: 'booked', link: 'https://example.com/x', by: 'teacher' + SCHOOL}));
  await yes('teacher: set up the call', updateDoc(doc(teach, R(1)), {status: 'booked', link: 'https://meet.google.com/abc-defg-hij', by: 'teacher' + SCHOOL})); }
await yes('paused alum gets nothing new (setup)', updateDoc(doc(ethan, 'alumni/ethan'), {state: 'paused'}));
await no('ask an alum who is taking a break', ask(sam, 'sam', 'ethan'));

/* ---------- chats ---------- */
await reset();
await no('start a chat that is already open', setDoc(doc(jordan, 'chats/jordan_maya'), chat({status: 'open'})));
await no('chat with someone who said no chats', setDoc(doc(jordan, 'chats/jordan_ethan'), chat({alum: 'ethan', alumName: 'Ethan Park'})));
await no('alum: message a student who never wrote', setDoc(doc(maya, 'chats/sam_maya'), chat({student: 'sam', studentName: 'Sam R.', studentGrade: 12, by: 'maya', req: 'nothing'})));
await yes('student: invite to chat', setDoc(doc(jordan, 'chats/jordan_maya'), chat()));
await no('student: say yes for the alum', updateDoc(doc(jordan, 'chats/jordan_maya'), {status: 'open'}));
await no('write before both said yes', say(jordan, 'jordan', 'Hello?'));
await no('another student: open it', updateDoc(doc(sam, 'chats/jordan_maya'), {status: 'open'}));
await yes('alum: say yes', updateDoc(doc(maya, 'chats/jordan_maya'), {status: 'open'}));
await yes('student: write', say(jordan, 'jordan', 'Hi Maya! Did you apply early?'));
await yes('alum: write back', say(maya, 'maya', 'I did. Almost backed out the night before.'));
await no('write as the other person', say(jordan, 'maya', 'I said this'));
await no('phone number in a chat', say(jordan, 'jordan', 'call 617-555-0142'));
await no('phone number hidden in the preview line', (() => { const b = writeBatch(jordan); b.set(doc(collection(jordan, 'chats/jordan_maya/messages')), {by: 'jordan', text: 'hi', at: now()}); b.update(doc(jordan, 'chats/jordan_maya'), {last: '617-555-0142', lastBy: 'jordan', lastAt: now()}); return b.commit(); })());
await no('another student: read the messages', getDocs(collection(sam, 'chats/jordan_maya/messages')));
await no('another alum: read the messages', getDocs(collection(ethan, 'chats/jordan_maya/messages')));
await no('another student: write in it', say(sam, 'sam', 'hey'));
await yes('teacher: read the messages', getDocs(collection(teach, 'chats/jordan_maya/messages')));
const first = await getDocs(collection(jordan, 'chats/jordan_maya/messages')).then(s => s.docs[0].id);
await no('student: delete a message', deleteDoc(doc(jordan, 'chats/jordan_maya/messages/' + first)));
await no('alum: delete a message', deleteDoc(doc(maya, 'chats/jordan_maya/messages/' + first)));
await no('change a message', updateDoc(doc(jordan, 'chats/jordan_maya/messages/' + first), {text: 'changed'}));
await no('delete the whole chat', deleteDoc(doc(maya, 'chats/jordan_maya')));
await no('teacher: put words in a message', updateDoc(doc(teach, 'chats/jordan_maya/messages/' + first), {hidden: true, text: 'changed'}));
await yes('teacher: remove a message', updateDoc(doc(teach, 'chats/jordan_maya/messages/' + first), {hidden: true, text: ''}));
await yes('teacher: stop a chat', updateDoc(doc(teach, 'chats/jordan_maya'), {status: 'stopped', endedBy: 'teach'}));
await no('write in a chat a teacher stopped', say(jordan, 'jordan', 'hello?'));
await no('open a chat a teacher stopped', updateDoc(doc(jordan, 'chats/jordan_maya'), {status: 'open'}));
await yes('teacher: let it go on', updateDoc(doc(teach, 'chats/jordan_maya'), {status: 'open', endedBy: ''}));
await yes('mark it read', updateDoc(doc(jordan, 'chats/jordan_maya'), {seenS: now()}));
await no('mark it read for the other person', updateDoc(doc(jordan, 'chats/jordan_maya'), {seenA: now()}));
await god(db => setDoc(doc(db, 'site/settings'), {chats: false, checkQuestions: true, signups: true, calls: true}));
await no('write while a teacher has chats turned off', say(jordan, 'jordan', 'still there?'));
await god(db => setDoc(doc(db, 'site/settings'), {chats: true, checkQuestions: true, signups: true, calls: true}));
/* an open chat must not outlive the page a teacher approved */
await god(db => updateDoc(doc(db, 'alumni/maya'), {state: 'paused'}));
await yes('alum on a break: finish a chat that is already open', say(maya, 'maya', 'Sorry, busy week. Back now.'));
await god(db => updateDoc(doc(db, 'alumni/maya'), {state: 'no', live: false}));
await no('alum whose page was taken down: keep writing', say(maya, 'maya', 'Are you still there?'));
await yes('student: still leave that chat, or write a goodbye', say(jordan, 'jordan', 'Thanks for everything.'));
await god(db => deleteDoc(doc(db, 'alumni/maya')));
await no('alum who took their own page down: keep writing', say(maya, 'maya', 'Hello?'));
await god(db => setDoc(doc(db, 'alumni/maya'), page('Maya', 'Okafor', {state: 'ok', live: true})));
await yes('student: leave', updateDoc(doc(jordan, 'chats/jordan_maya'), {status: 'left', endedBy: 'jordan'}));
await no('alum: keep writing after they left', say(maya, 'maya', 'come back'));
await no('alum: open it again', updateDoc(doc(maya, 'chats/jordan_maya'), {status: 'open'}));
await no('alum: ask again after they left', updateDoc(doc(maya, 'chats/jordan_maya'), {status: 'asked', by: 'maya', at: now()}));
await yes('both sides: list your chats', Promise.all([getDocs(query(collection(jordan, 'chats'), where('student', '==', 'jordan'))), getDocs(query(collection(maya, 'chats'), where('alum', '==', 'maya')))]));
await yes('student: change your mind', updateDoc(doc(jordan, 'chats/jordan_maya'), {status: 'asked', by: 'jordan', at: now()}));
await yes('student: ask first', ask(sam, 'sam', 'maya'));
await yes('alum: invite a student who wrote to you', setDoc(doc(maya, 'chats/sam_maya'), chat({student: 'sam', studentName: 'Sam R.', studentGrade: 12, by: 'maya', req: `sam_${DAY}_1`})));

/* ---------- Q&A ---------- */
await reset();
const post = (db, id, u, o = {}, name = 'Jordan L.') => { const b = writeBatch(db); b.set(doc(db, 'questions/' + id), {text: 'How many APs should I take?', topic: 'Classes', grade: 11, state: 'waiting', same: 0, answers: 0, at: now(), ...o}); b.set(doc(db, 'askers/' + id), {uid: u, name, at: now()}); return b.commit(); };
await yes('student: post a question', post(jordan, 'q1', 'jordan'));
await no('skip the teacher', post(jordan, 'q2', 'jordan', {state: 'ok'}));
await no('post under another name', post(jordan, 'q3', 'sam', {}, 'Sam R.'));
await no('another student: see it early', getDoc(doc(sam, 'questions/q1')));
await yes('you can see your own', getDoc(doc(jordan, 'questions/q1')));
await yes('teacher: put it on the board', updateDoc(doc(teach, 'questions/q1'), {state: 'ok'}));
await yes('another student: sees it now', getDocs(query(collection(sam, 'questions'), where('state', '==', 'ok'))));
await no('another student: find out who asked', getDoc(doc(sam, 'askers/q1')));
await no('alum: find out who asked', getDoc(doc(maya, 'askers/q1')));
await yes('teacher: see who asked', getDoc(doc(teach, 'askers/q1')));
const answer = (db, by, name, o = {}) => { const b = writeBatch(db); b.set(doc(collection(db, 'answers')), {q: 'q1', by, name, cls: 2020, text: 'Take the ones you like.', at: now(), hidden: false, ...o}); b.update(doc(db, 'questions/q1'), {answers: increment(1)}); return b.commit(); };
await yes('alum: answer', answer(maya, 'maya', 'Maya Okafor'));
await no('waiting alum: answer', answer(devon, 'devon', 'Devon Clarke'));
await no('student: answer', answer(jordan, 'jordan', 'Jordan L.'));
await no('answer under another name', answer(maya, 'maya', 'Ethan Park'));
await no('answer with an email in it', answer(maya, 'maya', 'Maya Okafor', {text: 'write me: maya@home.example'}));
{ const s = db => { const b = writeBatch(db); b.set(doc(db, 'same/q1_sam'), {q: 'q1', uid: 'sam'}); b.update(doc(db, 'questions/q1'), {same: increment(1)}); return b.commit(); }; await yes('same question', s(sam)); await no('same question twice', s(sam)); }

/* ---------- opportunities, events, reports ---------- */
const opp = (by, byName, o = {}) => ({by, byName, type: 'intern', title: 'Lab helper', org: 'Lab in Boston', when: 'July', pay: 'Paid', grades: 'Any grade', desc: 'Help with experiments and data entry in a real lab all summer.', state: 'waiting', at: now(), ...o});
await yes('alum: post an opportunity', setDoc(doc(maya, 'opps/o1'), opp('maya', 'Maya Okafor')));
await no('alum: skip the teacher', setDoc(doc(maya, 'opps/o2'), opp('maya', 'Maya Okafor', {state: 'ok'})));
await no('student: post one', setDoc(doc(jordan, 'opps/o3'), opp('jordan', 'Jordan L.')));
await no('student: see it early', getDoc(doc(jordan, 'opps/o1')));
await no('apply before a teacher checked it', ask(jordan, 'jordan', 'maya', 1, {type: 'opp', opp: 'o1', oppTitle: 'Lab helper'}));
await yes('teacher: approve it', updateDoc(doc(teach, 'opps/o1'), {state: 'ok'}));
await yes('student: apply', ask(jordan, 'jordan', 'maya', 1, {type: 'opp', opp: 'o1', oppTitle: 'Lab helper'}));
await no('student: add an event', setDoc(doc(jordan, 'events/e1'), {title: 'Party', when: Timestamp.now(), end: '', place: 'My house', desc: '', speakers: []}));
await yes('teacher: add an event', setDoc(doc(teach, 'events/e1'), {title: 'Alumni night', when: Timestamp.now(), end: '8:00 PM', place: 'Library', desc: '', speakers: ['maya']}));
await yes('student: going', setDoc(doc(jordan, 'going/e1_jordan'), {event: 'e1', uid: 'jordan', name: 'Jordan L.'}));
await no("student: see who's going", getDocs(collection(sam, 'going')));
await yes('student: report something', setDoc(doc(jordan, 'flags/f1'), {by: 'jordan', byName: 'Jordan L.', kind: 'chat', ref: 'jordan_maya', why: 'This felt off', at: now(), done: false}));
await no('student: read reports', getDocs(collection(sam, 'flags')));
await no('alum: read reports', getDocs(collection(maya, 'flags')));
await yes('teacher: read reports', getDocs(collection(teach, 'flags')));

/* ---------- a teacher pauses an account ---------- */
await yes('teacher: pause a student', (() => { const b = writeBatch(teach); b.update(doc(teach, 'users/jordan'), {off: true}); b.set(doc(teach, 'blocked/jordan' + SCHOOL), {by: 'teacher' + SCHOOL, at: now()}); return b.commit(); })());
await no('paused student: unpause yourself', updateDoc(doc(jordan, 'users/jordan'), {off: false}));
await no('paused student: delete the account to start over', deleteDoc(doc(jordan, 'users/jordan')));
await no('paused student: come back with a fresh sign-in', setDoc(doc(as('jordan2', 'jordan' + SCHOOL), 'users/jordan2'), kid('Jordan', 'Lee', 11, 'Google jordan2')));
await no('student: see who is paused', getDocs(collection(sam, 'blocked')));
await no('paused student: see alumni', getDocs(query(collection(jordan, 'alumni'), where('live', '==', true))));
await no('paused student: ask', ask(jordan, 'jordan', 'ethan', 2));
await yes('teacher: pause an alum', updateDoc(doc(teach, 'users/maya'), {off: true}));
await no('paused alum: answer', answer(maya, 'maya', 'Maya Okafor'));
await no('student: pause someone', updateDoc(doc(sam, 'users/ethan'), {off: true}));
await yes('ask for your account to be deleted', (() => { const b = writeBatch(sam); b.set(doc(sam, 'leaving/sam'), {at: now(), name: 'Sam R.', email: 'sam' + SCHOOL}); b.delete(doc(sam, 'users/sam')); return b.commit(); })());
await no("ask for someone else's to be deleted", setDoc(doc(sam, 'leaving/ethan'), {at: now(), name: 'Ethan', email: 'ethan@home.example'}));
await no('student: delete accounts', deleteDoc(doc(sam, 'users/ethan')));
await yes('teacher: delete an account', deleteDoc(doc(teach, 'users/ethan')));
await no('a place nobody thought of', setDoc(doc(jordan, 'something/else'), {a: 1}));

/* ---------- one thing wrong at a time ----------
   Each line is something that would be fine, with a single thing changed, and each one must be refused.
   This notices a rule that got lost, even when another rule still blocks the obvious way in. */
const each = (what, f, breaks) => Promise.all(Object.entries(breaks).map(([k, v]) => no(`${what}: ${k}`, f(v))));
const OLD = Timestamp.fromMillis(Date.now() - 864e5), SOON = Timestamp.fromMillis(Date.now() + 3 * 864e5), x = n => 'x'.repeat(n), T = 'teacher' + SCHOOL;
const edit = (f, l, o) => (({state, live, thanks, ...p}) => p)(page(f, l, o));
const batch = (db, ...w) => { const b = writeBatch(db); for (const [k, p, v] of w) b[k](doc(db, p), v); return b.commit(); };
const unv = as('unv', 'unv@home.example', false), offkid = as('offkid', 'offkid' + SCHOOL), offnew = as('offnew', 'offnew@home.example'), offold = as('offold', 'offold@home.example');
const nopage = as('nopage', 'nopage@home.example'), kidalum = as('kidalum', 'kidalum' + SCHOOL), oddkid = as('oddkid', 'oddkid@home.example'), t2 = as('t2', T, false), rest = as('rest', 'rest@home.example');
const req = (from, to, o = {}) => ({from, fromName: from === 'jordan' ? 'Jordan L.' : 'X X.', fromGrade: 11, fromClubs: ['Soccer'], to, toName: 'X', type: 'q', topic: '', msg: 'What do you wish you knew?', status: 'sent', at: now(), ...o});
const question = (o = {}) => ({text: 'How many APs should I take?', topic: 'Classes', grade: 11, state: 'ok', same: 0, answers: 0, at: now(), ...o});
const said = (o = {}) => ({q: 'ok1', by: 'maya', name: 'Maya Okafor', cls: 2020, text: 'Take the ones you like.', at: now(), hidden: false, ...o});
const flag = (o = {}) => ({by: 'jordan', byName: 'Jordan L.', kind: 'chat', ref: 'jordan_maya', why: 'This felt off', at: now(), done: false, ...o});
const night = (o = {}) => ({title: 'Alumni night', when: SOON, end: '8:00 PM', place: 'Library', desc: '', speakers: ['maya'], ...o});
await reset();
await god(async db => {
  const all = {
    /* fake and unv never confirmed their email. off... were paused by a teacher. */
    'users/fake': kid('Fake', 'X'), 'users/unv': grad('Unv', 'X'), 'alumni/unv': page('Unv', 'X'), 'photos/unv': {src: JPG}, 'edits/unv': edit('Unv', 'X'),
    'users/offkid': {...kid('Offkid', 'X'), off: true}, 'users/offnew': {...grad('Offnew', 'X'), off: true}, 'alumni/offnew': page('Offnew', 'X'), 'users/offold': {...grad('Offold', 'X'), off: true}, 'alumni/offold': page('Offold', 'X', {state: 'ok', live: true}),
    'users/nopage': grad('Nopage', 'X'), 'users/offnone': {...grad('Offnone', 'X'), off: true}, 'users/kidalum': {...grad('Kidalum', 'X'), email: 'kidalum' + SCHOOL}, 'users/oddkid': {...kid('Oddkid', 'X'), email: 'oddkid@home.example'},
    'users/rest': grad('Rest', 'X'), 'alumni/rest': page('Rest', 'X', {state: 'paused', live: true}), 'users/twin': {...kid('Jordan', 'Lee')},
    'photos/maya': {src: JPG}, 'photos/devon': {src: JPG}, 'edits/maya': edit('Maya', 'Okafor'), 'blocked/gone@home.example': {by: T, at: now()},
    'thanks/ethan_sam': {from: 'sam', to: 'ethan', at: now()}, 'thanks/ethan_fake': {from: 'fake', to: 'ethan', at: now()},
    'requests/new': req('jordan', 'maya'), 'requests/call': req('jordan', 'maya', {type: 'call'}), 'requests/time': req('jordan', 'maya', {type: 'call', status: 'time', callAt: SOON}), 'requests/done': req('jordan', 'maya', {type: 'call', status: 'replied', reply: 'Sure', replyAt: now()}),
    'requests/devon': req('jordan', 'devon', {type: 'call'}), 'requests/fake': req('fake', 'maya'), 'requests/offkid': req('offkid', 'maya'), 'requests/ethan': req('jordan', 'ethan'), 'requests/offold': req('jordan', 'offold'), [R(5)]: req('jordan', 'ethan', {toName: 'Ethan Park'}),
    'load/ethan': {month: MONTH, n: 1, last: 'x'}, 'load/unv': {month: MONTH, n: 1, last: 'x'},
    'chats/asked': chat(), 'chats/open': chat({status: 'open', seenA: OLD}), 'chats/stopped': chat({status: 'stopped', endedBy: 'jordan'}), 'chats/left': chat({status: 'left', endedBy: 'jordan'}), 'chats/no': chat({status: 'no', endedBy: 'jordan'}),
    'chats/offasked': chat({alum: 'offold', alumName: 'Offold X'}), 'chats/offopen': chat({student: 'offkid', status: 'open'}), 'chats/offleft': chat({student: 'offkid', status: 'left', endedBy: 'offkid'}), 'chats/fakeopen': chat({student: 'fake', status: 'open'}),
    'chats/open/messages/m': {by: 'maya', text: 'Hello', at: now()}, 'chats/fakeopen/messages/m': {by: 'maya', text: 'Hello', at: now()},
    'questions/ok1': question(), 'askers/ok1': {uid: 'jordan', name: 'Jordan L.', at: now()}, 'questions/wait1': question({state: 'waiting'}), 'askers/wait1': {uid: 'jordan', name: 'Jordan L.', at: now()}, 'questions/fakeq': question({state: 'waiting'}), 'askers/fakeq': {uid: 'fake', name: 'Fake X.', at: now()}, 'questions/alone': question(),
    'same/ok1_sam': {q: 'ok1', uid: 'sam'}, 'same/ok1_fake': {q: 'ok1', uid: 'fake'}, 'answers/a1': said(), 'answers/gone': said({hidden: true}),
    'opps/ok': opp('maya', 'Maya Okafor', {state: 'ok'}), 'opps/unv': opp('unv', 'Unv X'), 'opps/off': opp('offold', 'Offold X', {state: 'ok'}), 'opps/wait': opp('maya', 'Maya Okafor'),
    'events/e1': night(), 'going/e1_sam': {event: 'e1', uid: 'sam', name: 'Sam R.'}, 'going/e1_fake': {event: 'e1', uid: 'fake', name: 'Fake X.'},
    'flags/f1': flag(), 'leaving/ethan': {at: now(), name: 'Ethan Park', email: 'ethan@home.example'}, 'leaving/unv': {at: now(), name: 'Unv X', email: 'unv@home.example'}
  };
  for (const [p, v] of Object.entries(all)) await setDoc(doc(db, p), v);
});
let count = 0;
const settings = o => god(db => setDoc(doc(db, 'site/settings'), {chats: true, checkQuestions: true, signups: true, calls: true, ...o}));
const get = (db, p) => getDoc(doc(db, p)), set = (db, p, v) => setDoc(doc(db, p), v), upd = (db, p, v) => updateDoc(doc(db, p), v), gone = (db, p) => deleteDoc(doc(db, p));
const list = (db, f, ...w) => getDocs(w.length ? query(collection(db, f), ...w) : collection(db, f));

/* reading */
await each('email never confirmed, read your own', ([db, p]) => get(db, p), {account: [fake, 'users/fake'], page: [unv, 'alumni/unv'], change: [unv, 'edits/unv'], photo: [unv, 'photos/unv'], 'thank-you': [fake, 'thanks/ethan_fake'], request: [fake, 'requests/fake'], count: [unv, 'load/unv'], chat: [fake, 'chats/fakeopen'], message: [fake, 'chats/fakeopen/messages/m'],
  question: [fake, 'questions/fakeq'], 'name on a question': [fake, 'askers/fakeq'], 'same question': [fake, 'same/ok1_fake'], opportunity: [unv, 'opps/unv'], event: [fake, 'going/e1_fake'], 'goodbye note': [unv, 'leaving/unv'], settings: [fake, 'site/settings'], 'teacher entry': [t2, 'teachers/' + T]});
await each('signed in with no account', ([db, p]) => get(db, p), {'a page': [stranger, 'alumni/maya'], 'a photo': [stranger, 'photos/maya'], 'a count': [stranger, 'load/ethan'], 'a question': [stranger, 'questions/ok1'], 'an answer': [stranger, 'answers/a1'], 'an opportunity': [stranger, 'opps/ok'], 'an event': [stranger, 'events/e1']});
await each('signed in with no account, list', ([f, ...w]) => list(stranger, f, ...w), {alumni: ['alumni', where('live', '==', true)], questions: ['questions', where('state', '==', 'ok')], answers: ['answers', where('hidden', '==', false)], opportunities: ['opps', where('state', '==', 'ok')], events: ['events']});
await each('student, look at', ([db, p]) => get(db, p), {'a photo nobody approved': [jordan, 'photos/devon'], "someone else's thank-you": [jordan, 'thanks/ethan_sam'], 'a chat you are not in': [sam, 'chats/open'], 'a hidden answer': [jordan, 'answers/gone'], "someone's same question": [jordan, 'same/ok1_sam'], "someone else's plans": [jordan, 'going/e1_sam'], 'a goodbye note': [jordan, 'leaving/ethan'],
  'who is paused': [jordan, 'blocked/gone@home.example'], 'a teacher entry': [jordan, 'teachers/' + T], 'a report you sent': [jordan, 'flags/f1'], 'an opportunity nobody approved': [jordan, 'opps/wait']});
await each('student, list all of', f => list(jordan, f), {alumni: 'alumni', photos: 'photos', edits: 'edits', users: 'users', teachers: 'teachers', questions: 'questions', askers: 'askers', answers: 'answers', opps: 'opps', chats: 'chats', leaving: 'leaving', thanks: 'thanks', same: 'same'});
await each("a teacher's address, never confirmed", f => f(), {'read a request': () => get(t2, 'requests/new'), 'list accounts': () => list(t2, 'users'), 'read a chat': () => get(t2, 'chats/open'), 'say yes to a page': () => upd(t2, 'alumni/devon', {state: 'ok', live: true}), 'change the settings': () => set(t2, 'site/settings', {chats: true, checkQuestions: false, signups: true, calls: true}), 'add a teacher': () => set(t2, 'teachers/friend@home.example', {name: 'Friend', by: T, at: now()})});
await each('a student account on a home address', f => f(), {'look at a page': () => get(oddkid, 'alumni/maya'), 'list alumni': () => list(oddkid, 'alumni', where('live', '==', true)), 'read the board': () => get(oddkid, 'questions/ok1'), 'ask': () => ask(oddkid, 'oddkid', 'maya', 1)});
await each('an alum account on a school address', f => f(), {'look at a page': () => get(kidalum, 'alumni/maya'), 'read the board': () => get(kidalum, 'questions/ok1'), 'read a request': () => get(kidalum, 'requests/new')});
await yes('student: check whether you are a teacher', get(jordan, 'teachers/jordan' + SCHOOL));
await yes('student: read the settings', get(jordan, 'site/settings'));

/* accounts */
const nu = as('nu', 'nu' + SCHOOL), nuKid = (o = {}) => ({...kid('Nu', 'X'), ...o}), nuold = as('nuold', 'nuold@home.example');
await each('new student', o => set(nu, 'users/nu', nuKid(o)), {'joined yesterday': {at: OLD}, 'no first name': {first: ''}, 'a first name that is too long': {first: x(41)}, 'a last name that is too long': {last: x(41)}, 'a last name that is a number': {last: 5}, 'already paused': {off: true}, "someone else's email": {email: 'jordan' + SCHOOL}, 'too many clubs': {clubs: Array(21).fill('a')}, 'clubs with an essay in them': {clubs: [x(801)]}, 'clubs that are not a list': {clubs: 'Soccer'},
  'too many career ideas': {fields: Array(13).fill('a')}, 'a college list, which the app never asks for': {colleges: ['Boston College']}, 'emails every minute': {notify: 'always'}, 'a long proof': {proof: x(121)}, 'a first name that is a list': {first: ['Nu']}, 'grade 13': {grade: 13}, 'a grade in words': {grade: '11'}, 'a teacher note': {why: 'ok'}, 'no such role': {role: 'admin'}});
await yes('new student: everything filled in right', set(nu, 'users/nu', nuKid({notify: 'none'})));
await no('new account under a different id', set(jordan, 'users/spare', kid('Jordan', 'Lee')));
await no('change an old account with your email but not your id', upd(jordan, 'users/twin', {grade: 12}));
await no('email never confirmed: change your account', upd(fake, 'users/fake', {grade: 12}));
await no('email never confirmed: close your account', gone(fake, 'users/fake'));
await each('change your account', o => upd(jordan, 'users/jordan', o), {'the day you joined': {at: now()}, 'the name Google has': {google: 'Someone Else'}, email: {email: 'sam' + SCHOOL}, 'a made-up field': {admin: true}, 'grade 8': {grade: 8}, 'no name': {first: ''}});
await each('teacher, change an account', o => upd(teach, 'users/devon', o), {'paused: maybe': {off: 'maybe'}, 'a note and the name': {why: 'Hi', checkedBy: T, checkedAt: now(), first: 'Dev'}, 'a very long note': {why: x(301), checkedBy: T, checkedAt: now()}, 'a note that is a number': {why: 5, checkedBy: T, checkedAt: now()}, 'a note from yesterday': {why: 'Hi', checkedBy: T, checkedAt: OLD}, 'a pause and a note in one': {off: true, why: 'Hi', checkedBy: T, checkedAt: now()}});
await no('alum: write a note as yourself', upd(devon, 'users/devon', {why: '', checkedBy: 'devon@home.example', checkedAt: now()}));
await no('student: write a note about an alum', upd(jordan, 'users/devon', {why: '', checkedBy: 'jordan' + SCHOOL, checkedAt: now()}));
await no('student: let a paused person back in', gone(jordan, 'blocked/gone@home.example'));
await each('pause an email', ([db, p, v]) => set(db, p, v), {'as a student': [jordan, 'blocked/a@home.example', {by: 'jordan' + SCHOOL, at: now()}], 'in capitals': [teach, 'blocked/A@home.example', {by: T, at: now()}], 'with something extra': [teach, 'blocked/a@home.example', {by: T, at: now(), x: 1}], 'as another teacher': [teach, 'blocked/a@home.example', {by: 'other' + SCHOOL, at: now()}]});
await yes('teacher: add a teacher', set(teach, 'teachers/new' + SCHOOL, {name: 'New', by: T, at: now()}));
await each('add a teacher', ([db, p, v]) => set(db, p, v), {'as a student': [jordan, 'teachers/jordan' + SCHOOL, {name: 'J', by: 'jordan' + SCHOOL, at: now()}], 'in capitals': [teach, 'teachers/New2' + SCHOOL, {name: 'N', by: T, at: now()}], 'without an email': [teach, 'teachers/new2', {name: 'N', by: T, at: now()}], 'with something extra': [teach, 'teachers/new2' + SCHOOL, {name: 'N', by: T, at: now(), x: 1}], 'with a very long name': [teach, 'teachers/new2' + SCHOOL, {name: x(61), by: T, at: now()}], 'as another teacher': [teach, 'teachers/new2' + SCHOOL, {name: 'N', by: 'other' + SCHOOL, at: now()}]});
await no('teacher: change another teacher', upd(teach, 'teachers/new' + SCHOOL, {name: 'Changed'}));
await no('teacher: remove yourself', gone(teach, 'teachers/' + T));
await no('student: remove a teacher', gone(jordan, 'teachers/new' + SCHOOL));
await yes('teacher: remove a teacher', gone(teach, 'teachers/new' + SCHOOL));
await each('settings', ([db, o]) => set(db, 'site/settings', {chats: true, checkQuestions: true, signups: true, calls: true, ...o}), {'as a student': [jordan, {}], 'something extra': [teach, {x: 1}], 'chats: maybe': [teach, {chats: 'maybe'}], 'questions: maybe': [teach, {checkQuestions: 'maybe'}], 'sign-ups: maybe': [teach, {signups: 'maybe'}], 'calls: maybe': [teach, {calls: 'maybe'}]});
await yes('teacher: change the settings', set(teach, 'site/settings', {chats: true, checkQuestions: true, signups: true, calls: true}));

/* pages */
const wrongs = {'no first name': {first: ''}, 'a very long first name': {first: x(41)}, 'no last name': {last: ''}, 'a very long last name': {last: x(41)}, 'class in words': {cls: '2020'}, 'class of 1900': {cls: 1900}, 'class of next year': {cls: d.getUTCFullYear() + 1}, 'class of 2020 and a half': {cls: 2020.5}, 'no such path': {status: 'space'}, 'an empty headline': {now: 'x'}, 'a very long headline': {now: x(91)}, 'a phone number in the headline': {now: 'Call 617-555-0142'}, 'a very long second line': {sub: x(91)}, 'no field': {field: ''}, 'a very long field': {field: x(21)},
  'too many clubs': {clubs: Array(21).fill('a')}, 'too many topics': {ask: Array(6).fill('a')}, 'a very long note': {note: x(221)}, 'an email in the note': {note: 'write me at a@home.example'}, 'a path that is not a list': {path: 'x'}, 'five steps': {path: Array(5).fill({w: '', where: 'BC', what: ''})}, 'a step with something extra': {path: [{w: '', where: 'BC', what: '', x: 1}]}, 'very long years in a step': {path: [{w: x(25), where: 'BC', what: ''}]}, 'a step with no place': {path: [{w: '', where: '', what: ''}]}, 'a step with a very long place': {path: [{w: '', where: x(81), what: ''}]}, 'a step with a very long story': {path: [{w: '', where: 'BC', what: x(91)}]},
  'a link as a place': {path: [{w: '', where: 'www.example.com', what: ''}]}, 'a handle in a step': {path: [{w: '', where: 'BC', what: 'find me @devonc'}]}, 'a small photo that is a link': {thumb: 'https://example.com/a.jpg'}, 'a small photo that is huge': {thumb: JPG.slice(0, 7001)}, 'open to nothing': {open: []}, 'open to something odd': {open: ['q', 'lunch']}, 'a limit of 3': {cap: 3}, 'a very long reply time': {reply: x(31)},
  'a phone number as a name': {first: '617-555-0142'}, 'a link as a last name': {last: 'www.example.com'}, 'a handle in the second line': {sub: 'I am @devonc'}, 'a link in the clubs': {clubs: ['Chess', 'https://example.com']}, 'an email in what they can talk about': {ask: ['Write a@home.example']}, 'a phone number as the years of a step': {path: [{w: '(617) 555-0142', where: 'BC', what: ''}]},
  'a name that is a number': {first: 5}, 'a headline with a line break': {now: 'Finance\nat BC'}, 'a note that is a list': {note: ['Hi']}, 'clubs that are a word': {clubs: 'Chess'}, 'a step that is a word': {path: ['BC']}, 'a step with no years': {path: [{where: 'BC', what: ''}]}, 'an open-to list that is a word': {open: 'q'}, 'open to the same thing six times': {open: Array(6).fill('q')}, 'a reply time that is a number': {reply: 5}, 'a small photo that is a number': {thumb: 5}};
for (const n of [1, 2, 3]) wrongs['a bad step ' + (n + 1)] = {path: [...Array(n).fill({w: '', where: 'BC', what: ''}), {w: '', where: '', what: ''}]};
await each('waiting alum, page with', o => upd(devon, 'alumni/devon', o), wrongs);
await each('live alum, change with', o => set(maya, 'edits/maya', edit('Maya', 'Okafor', o)), {...wrongs, 'something extra': {x: 1}, 'a date from yesterday': {at: OLD}, 'a photo that is a link': {photo: 'https://example.com/a.jpg'}, 'a photo that is huge': {photo: JPG + JPG + JPG}});
await yes('live alum: a change with a photo', set(maya, 'edits/maya', edit('Maya', 'Okafor', {photo: JPG})));
await each('waiting alum, on their own page', o => upd(devon, 'alumni/devon', o), {'say yes to yourself': {state: 'ok'}, 'go live': {live: true}, 'thank-yous': {thanks: 5}, 'a pause': {state: 'paused'}, 'a different date': {at: now()}});
await each('live alum, on their own page', o => upd(maya, 'alumni/maya', o), {'new words, straight back to waiting': {now: 'Something new', state: 'waiting'}, 'state: no': {state: 'no'}, 'hide without a teacher': {live: false}, 'a limit of 3': {cap: 3}});
await each('page', ([db, p, v]) => upd(db, p, v), {'someone else changes a waiting one': [ethan, 'alumni/devon', {note: 'Hi'}], 'a paused account changes a waiting one': [offnew, 'alumni/offnew', {note: 'Hi'}], 'email never confirmed': [unv, 'alumni/unv', {note: 'Hi'}], 'a paused account changes a live one': [offold, 'alumni/offold', {cap: 5}], 'a student says yes': [jordan, 'alumni/devon', {state: 'ok', live: true}],
  'a teacher makes up a state': [teach, 'alumni/devon', {state: 'odd', live: false}], 'waiting and live at once': [teach, 'alumni/devon', {state: 'waiting', live: true}], 'yes but not live': [teach, 'alumni/devon', {state: 'ok', live: false}], 'a teacher gives thank-yous': [teach, 'alumni/maya', {thanks: 50}]});
const nup = as('nup', 'nup@home.example'), start = (o = {}, u = {}) => batch(nup, ['set', 'users/nup', {...grad('Nup', 'X'), ...u}], ['set', 'alumni/nup', page('Nup', 'X', o)]);
await each('sign up as an alum', o => start(o), {'something extra': {checked: true}, 'state: no': {state: 'no'}, 'live already': {live: true}, 'thank-yous already': {thanks: 3}, 'joined yesterday': {at: OLD}, 'a phone number in the note': {note: 'Call 617-555-0142'}});
await each('make a page', ([db, id, f]) => set(db, 'alumni/' + id, page(f, 'X')), {'for someone else': [stranger, 'nopage', 'Nopage'], 'with a school account': [kidalum, 'kidalum', 'Kidalum'], 'as a student': [oddkid, 'oddkid', 'Oddkid'], 'while paused': [as('offnone', 'offnone@home.example'), 'offnone', 'Offnone'], 'email never confirmed': [as('nopage', 'nopage@home.example', false), 'nopage', 'Nopage']});
await yes('make a page: your own', set(nopage, 'alumni/nopage', page('Nopage', 'X')));
/* Google stops a rule after 1000 small steps, so try the longest page there can be, everywhere a page is written */
const most = (t, n) => t.repeat(Math.ceil(n / t.length)).slice(0, n - 1) + 'e', fullest = {cls: 2020, status: 'college', now: most('Finance at Boston College ', 90), sub: most('Senior this year ', 90), field: most('business ', 20), clubs: Array(20).fill(most('Track and field ', 40)), ask: Array(5).fill(most('Picking a major ', 40)), note: most('Ask me anything.\nReally. ', 220),
  path: Array(4).fill({w: most('2016 to 2020 and then ', 24), where: most('Boston College and then some ', 80), what: most('Finance and a bit of history ', 90)}), thumb: JPG.slice(0, 7000), open: ['q', 'call', 'club', 'shadow', 'chat'], cap: 999, reply: most('within a day or so ', 30)}, NF = most('Alexandra ', 40), NL = most('Okafor ', 40);
const big = as('big', 'big@home.example'), whole = o => ({...page(NF, NL), ...fullest, ...o});
await yes('longest page: sign up', batch(big, ['set', 'users/big', {...grad('Big', 'X'), first: NF, last: NL, proof: most('Coach Doyle ', 120)}], ['set', 'alumni/big', whole({})]));
await yes('longest page: add the photo', set(big, 'photos/big', {src: JPG}));
await yes('longest page: fix it while waiting', upd(big, 'alumni/big', {...fullest, first: NF, last: NL, state: 'waiting'}));
await yes('longest page: a teacher says yes', upd(teach, 'alumni/big', {state: 'ok', live: true}));
await yes('longest page: change what you are open to', upd(big, 'alumni/big', {open: ['q'], cap: 2, reply: 'in a few days'}));
await yes('longest page: take a break', upd(big, 'alumni/big', {state: 'paused'}));
await yes('longest page: back from a break', upd(big, 'alumni/big', {state: 'ok'}));
const later = {...edit(NF, NL), ...fullest, photo: JPG};
await yes('longest page: send a change', set(big, 'edits/big', later));
await yes('longest page: a teacher says yes to the change', upd(teach, 'alumni/big', {...fullest, first: NF, last: NL}));
await yes('longest page: a student says thanks', batch(sam, ['set', 'thanks/big_sam', {from: 'sam', to: 'big', at: now()}], ['update', 'alumni/big', {thanks: increment(1)}]));
await each('remove', ([db, p]) => gone(db, p), {'a page, as a student': [jordan, 'alumni/maya'], 'a page, as another alum': [ethan, 'alumni/maya'], 'your page, email never confirmed': [unv, 'alumni/unv'], 'a change, as another alum': [ethan, 'edits/maya'], 'your change, email never confirmed': [unv, 'edits/unv'], 'a photo, as another alum': [ethan, 'photos/maya'], 'your photo, email never confirmed': [unv, 'photos/unv'], 'your thank-you': [sam, 'thanks/ethan_sam'], 'a count': [jordan, 'load/ethan'],
  'a request you got': [maya, 'requests/new'], 'your question': [jordan, 'questions/ok1'], 'your name from a question': [jordan, 'askers/ok1'], 'your same question': [sam, 'same/ok1_sam'], 'your answer': [maya, 'answers/a1'], 'your opportunity': [maya, 'opps/ok'], 'an event': [jordan, 'events/e1'], "someone else's plans": [jordan, 'going/e1_sam'], 'your plans, email never confirmed': [fake, 'going/e1_fake'], 'your report': [jordan, 'flags/f1'], "someone's goodbye note": [jordan, 'leaving/ethan'], 'your goodbye note, email never confirmed': [unv, 'leaving/unv']});
await each('send a change to a page', ([db, id, f]) => set(db, 'edits/' + id, edit(f, 'X')), {'while still waiting': [devon, 'devon', 'Devon'], 'for someone else': [ethan, 'maya', 'Maya']});
await each('photo', ([db, p, v]) => set(db, p, v), {"on someone else's page": [ethan, 'photos/devon', {src: JPG}], 'while paused': [offnew, 'photos/offnew', {src: JPG}], 'email never confirmed': [unv, 'photos/unv', {src: JPG}], 'on a live page without a teacher': [maya, 'photos/maya', {src: JPG}], 'with something extra': [devon, 'photos/devon', {src: JPG, x: 1}], 'an empty one': [devon, 'photos/devon', {src: ''}],
  'a student puts one on a page': [jordan, 'photos/maya', {src: JPG}], 'a teacher, with something extra': [teach, 'photos/maya', {src: JPG, x: 1}], 'a teacher, a link': [teach, 'photos/maya', {src: 'https://example.com/a.jpg'}]});
const thank = (db, who, to, o = {}, t = {}) => batch(db, ['update', 'alumni/' + to, {thanks: increment(1), ...o}], ['set', `thanks/${to}_${who}`, {from: who, to, at: now(), ...t}]);
await each('thank', ([db, who, to, o, t]) => thank(db, who, to, o, t), {'someone nobody approved': [jordan, 'jordan', 'devon'], 'and change their page': [jordan, 'jordan', 'maya', {now: 'Changed'}], 'twice as much': [jordan, 'jordan', 'maya', {thanks: increment(2)}], 'from yesterday': [jordan, 'jordan', 'maya', {}, {at: OLD}], 'with something extra': [jordan, 'jordan', 'maya', {}, {x: 1}], 'as someone else': [jordan, 'jordan', 'maya', {}, {from: 'sam'}], 'an alum, as an alum': [ethan, 'ethan', 'maya'], 'a second time': [sam, 'sam', 'ethan']});
await no('raise thank-yous without saying who you are', upd(jordan, 'alumni/maya', {thanks: increment(1)}));
await no('raise thank-yous again after saying it once', upd(sam, 'alumni/ethan', {thanks: increment(1)}));
await yes('student: say thank you', thank(jordan, 'jordan', 'maya'));

/* requests */
await each('ask', ([o, n = 2, e = {}]) => ask(jordan, 'jordan', 'ethan', 1, o, n, e), {'something extra': [{x: 1}], 'the wrong name for them': [{toName: 'Ethan P'}], 'the wrong clubs': [{fromClubs: ['Chess']}], 'already answered': [{status: 'replied'}], 'yesterday': [{at: OLD}], 'one word': [{msg: 'Hi'}], 'an essay': [{msg: x(601)}], 'a very long topic': [{topic: x(41)}], 'too many times': [{free: ['a', 'b', 'c', 'd']}], 'an opportunity inside a question': [{opp: 'ok'}], 'no such kind': [{type: 'lunch'}],
  'the wrong month': [{}, 2, {month: '2020-1'}], 'something extra in the count': [{}, 2, {x: 1}], 'the count points somewhere else': [{}, 2, {last: 'x'}], 'without counting': [{}, 0]});
await each('apply', o => ask(jordan, 'jordan', 'maya', 1, {type: 'opp', opp: 'ok', oppTitle: 'Lab helper', ...o}), {'to one nobody approved': {opp: 'wait'}, 'to one from someone else': {opp: 'off'}, 'without a title': {oppTitle: ''}, 'with a very long title': {oppTitle: x(81)}});
await no('raise a count with an old request', set(jordan, 'load/ethan', {month: MONTH, n: 2, last: R(5).slice(9)}));
await no('raise two counts with one request', batch(jordan, ['set', R(1), req('jordan', 'ethan', {toName: 'Ethan Park'})], ['set', 'load/ethan', {month: MONTH, n: 2, last: R(1).slice(9)}], ['set', 'load/maya', {month: MONTH, n: 1, last: R(1).slice(9)}]));
const all3 = o => ({'as an alum who is still waiting': [devon, 'requests/devon', o], 'as another alum': [ethan, 'requests/call', o], 'after it was answered': [maya, 'requests/done', o], 'and change the words': [maya, 'requests/call', {...o, msg: 'Changed by the alum'}]});
await each('mark as seen', a => upd(...a), all3({status: 'seen'}));
await each('answer', a => upd(...a), {...all3({status: 'replied', reply: 'Start early.', replyAt: now()}), 'with no such state': [maya, 'requests/call', {status: 'odd', reply: 'Start early.', replyAt: now()}], 'one letter': [maya, 'requests/call', {status: 'replied', reply: 'k', replyAt: now()}], 'a book': [maya, 'requests/call', {status: 'replied', reply: x(1501), replyAt: now()}], 'yesterday': [maya, 'requests/call', {status: 'replied', reply: 'Start early.', replyAt: OLD}]});
await each('offer a time', a => upd(...a), {...all3({status: 'time', callAt: SOON, replyAt: now()}), 'for something that is not a call': [maya, 'requests/new', {status: 'time', callAt: SOON, replyAt: now()}], 'with no such state': [maya, 'requests/call', {status: 'odd', callAt: SOON, replyAt: now()}], 'in words': [maya, 'requests/call', {status: 'time', callAt: 'tomorrow', replyAt: now()}], 'yesterday': [maya, 'requests/call', {status: 'time', callAt: SOON, replyAt: OLD}]});
await each('not this time', a => upd(...a), {...all3({status: 'no'}), 'with no such state': [maya, 'requests/call', {status: 'odd'}]});
await each('take back', a => upd(...a), {'while paused': [offkid, 'requests/offkid', {status: 'canceled'}], "someone else's": [sam, 'requests/new', {status: 'canceled'}], 'after the answer': [jordan, 'requests/done', {status: 'canceled'}], 'and change the words': [jordan, 'requests/new', {status: 'canceled', msg: 'Something else entirely'}], 'with no such state': [jordan, 'requests/new', {status: 'odd'}]});
const LINK = 'https://meet.google.com/abc-defg-hij';
await each('set up a call', a => upd(...a), {'as the alum': [maya, 'requests/time', {status: 'closed', by: 'maya@home.example'}], 'as the student': [jordan, 'requests/time', {status: 'booked', link: LINK, by: 'jordan' + SCHOOL}], 'and change the words': [teach, 'requests/time', {status: 'booked', link: LINK, by: T, msg: 'Changed'}], 'as another teacher': [teach, 'requests/time', {status: 'booked', link: LINK, by: 'other' + SCHOOL}], 'before there is a time': [teach, 'requests/call', {status: 'booked', link: LINK, by: T}], 'with no such state': [teach, 'requests/time', {status: 'odd', link: LINK, by: T}]});
await yes('teacher: close a request', upd(teach, 'requests/ethan', {status: 'closed', by: T}));

/* a kind of request that isn't one, and an opportunity slipped into a question */
await no('ask Maya for a "chat" as if it were a request', ask(jordan, 'jordan', 'maya', 1, {type: 'chat'}));
await no('question to Maya with her own opportunity attached', ask(jordan, 'jordan', 'maya', 1, {opp: 'ok', oppTitle: 'Lab helper'}));

/* calls and visits: off until a teacher turns them on */
for (const [how, set0] of [['turned off', () => settings({calls: false})], ['never set', () => god(db => gone(db, 'site/settings'))], ['set before the switch existed', () => god(db => set(db, 'site/settings', {chats: true, checkQuestions: true, signups: true}))], ['set to something odd', () => settings({calls: 'yes'})]]) {
  await set0();
  await each(`calls and visits ${how}`, f => f(), {'ask for a call': () => ask(jordan, 'jordan', 'maya', 1, {type: 'call'}), 'apply for an opportunity': () => ask(jordan, 'jordan', 'maya', 1, {type: 'opp', opp: 'ok', oppTitle: 'Lab helper'}), 'offer a time': () => upd(maya, 'requests/call', {status: 'time', callAt: SOON, replyAt: now()}), 'post an opportunity': () => set(maya, 'opps/off' + ++count, opp('maya', 'Maya Okafor'))});
}
await settings({calls: false});
await yes('calls off: answer a call request in writing', upd(maya, 'requests/call', {status: 'replied', reply: 'Happy to answer here.', replyAt: now()}));
await yes('calls off: a plain question still works', ask(jordan, 'jordan', 'maya', 1));
await settings();
await god(db => set(db, 'requests/call', req('jordan', 'maya', {type: 'call'})));
await yes('calls on again: offer a time', upd(maya, 'requests/call', {status: 'time', callAt: SOON, replyAt: now()}));
await god(async db => { await set(db, 'requests/call', req('jordan', 'maya', {type: 'call'})); await set(db, 'load/maya', {month: MONTH, n: 0, last: 'x'}); });

/* what a teacher may change in a chat, one field at a time */
await god(async db => { await set(db, 'chats/jordan_ethan', {student: 'jordan', studentName: 'Jordan L.', studentGrade: 11, alum: 'ethan', alumName: 'Ethan Park', by: 'jordan', status: 'stopped', at: now(), last: 'Hi', lastBy: 'jordan', lastAt: now()}); });
await each('teacher: change a stopped chat', o => upd(teach, 'chats/jordan_ethan', o), {'to a made-up state': {status: 'gone'}, 'to asked': {status: 'asked'}, 'open it and change the name': {status: 'open', alumName: 'Someone Else'}, 'blank the last line and change the name': {last: '', alumName: 'Someone Else'}, 'write the last line': {last: 'Hello'}});
await yes('teacher: blank the last line', upd(teach, 'chats/jordan_ethan', {last: ''}));
await yes('teacher: open a stopped chat', upd(teach, 'chats/jordan_ethan', {status: 'open'}));
await god(db => gone(db, 'chats/jordan_ethan'));

/* chats */
await each('invite to chat', ([o, id = 'jordan_maya']) => set(jordan, 'chats/' + id, chat(o)), {'something extra': [{x: 1}], 'under a made-up id': [{}, 'secret'], 'as if they asked': [{by: 'maya'}], 'yesterday': [{at: OLD}], 'with a message already in it': [{last: 'Hi'}], 'already ended': [{endedBy: 'maya'}], 'the wrong name for them': [{alumName: 'Maya O'}], 'your full name': [{studentName: 'Jordan Lee'}], 'the wrong grade': [{studentGrade: 12}], 'as another student': [{student: 'sam'}, 'sam_maya'], 'someone taking a break': [{alum: 'rest', alumName: 'Rest X'}, 'jordan_rest']});
await no('invite to chat while paused', set(offkid, 'chats/offkid_maya', chat({student: 'offkid', studentName: 'Offkid X.', by: 'offkid'})));
const invite = (o = {}) => chat({by: 'maya', req: 'new', ...o});
await each('alum, invite to chat', ([db, id, o]) => set(db, 'chats/' + id, o), {'while paused': [offold, 'jordan_offold', invite({alum: 'offold', alumName: 'Offold X', by: 'offold', req: 'offold'})], 'for another alum': [ethan, 'jordan_maya', invite({by: 'ethan', req: 'ethan'})], 'someone who never wrote': [maya, 'sam_maya', invite({student: 'sam'})], 'with a request to someone else': [ethan, 'jordan_ethan', invite({alum: 'ethan', alumName: 'Ethan Park', by: 'ethan'})], 'the wrong name': [maya, 'jordan_maya', invite({studentName: 'Jordan Lee'})], 'the wrong grade': [maya, 'jordan_maya', invite({studentGrade: 9})]});
await each('chat', a => upd(...a), {
  'yes, while paused': [offold, 'chats/offasked', {status: 'open'}], 'yes, and a message': [maya, 'chats/asked', {status: 'open', last: 'Hi'}], 'no such answer': [maya, 'chats/asked', {status: 'odd'}], 'yes, after a no': [maya, 'chats/no', {status: 'open'}],
  'no, while paused': [offold, 'chats/offasked', {status: 'no', endedBy: 'offold'}], 'no, from someone else': [sam, 'chats/asked', {status: 'no', endedBy: 'sam'}], 'no, when it is open': [maya, 'chats/open', {status: 'no', endedBy: 'maya'}], 'no, in their name': [maya, 'chats/asked', {status: 'no', endedBy: 'jordan'}], 'no, and a message': [maya, 'chats/asked', {status: 'no', endedBy: 'maya', last: 'Hi'}], 'odd, and who ended it': [maya, 'chats/asked', {status: 'odd', endedBy: 'maya'}],
  'leave, from someone else': [sam, 'chats/open', {status: 'left', endedBy: 'sam'}], 'leave before it opens': [maya, 'chats/asked', {status: 'left', endedBy: 'maya'}], 'leave in their name': [jordan, 'chats/open', {status: 'left', endedBy: 'maya'}], 'leave, and a message': [jordan, 'chats/open', {status: 'left', endedBy: 'jordan', last: 'Bye'}], 'leave, email never confirmed': [fake, 'chats/fakeopen', {status: 'left', endedBy: 'fake'}], 'end it with no such state': [jordan, 'chats/open', {status: 'odd', endedBy: 'jordan'}],
  'ask again, while paused': [offkid, 'chats/offleft', {status: 'asked', by: 'offkid', at: now()}], 'ask again, in their name': [jordan, 'chats/left', {status: 'asked', by: 'maya', at: now()}], 'ask again, yesterday': [jordan, 'chats/left', {status: 'asked', by: 'jordan', at: OLD}], 'ask again, and a message': [jordan, 'chats/left', {status: 'asked', by: 'jordan', at: now(), last: 'Hi'}], 'open again without asking': [jordan, 'chats/left', {status: 'open', by: 'jordan', at: now()}], 'ask again after a teacher stopped it': [jordan, 'chats/stopped', {status: 'asked', by: 'jordan', at: now()}],
  'mark read, from someone else': [sam, 'chats/open', {seenA: now()}], 'mark read, email never confirmed': [fake, 'chats/fakeopen', {seenS: now()}], 'mark read, and a message': [jordan, 'chats/open', {seenS: now(), last: 'Hi'}],
  'stop it, as an alum': [maya, 'chats/open', {status: 'stopped', endedBy: 'maya'}], 'teacher stops it and writes': [teach, 'chats/open', {status: 'stopped', endedBy: 'teach', last: 'x'}], 'teacher opens one nobody agreed to': [teach, 'chats/asked', {status: 'open', endedBy: ''}], 'teacher, no such state': [teach, 'chats/open', {status: 'odd'}], 'teacher changes the last line': [teach, 'chats/open', {last: 'Changed'}], 'alum clears the last line': [maya, 'chats/open', {last: ''}]});
const line = (o = {}) => ({last: 'Hello there', lastBy: 'jordan', lastAt: now(), ...o});
await each('last line', a => upd(...a), {'while paused': [offkid, 'chats/offopen', line({lastBy: 'offkid'})], 'from someone else': [sam, 'chats/open', line({lastBy: 'sam'})], 'before it opens': [jordan, 'chats/asked', line()], 'and a new name': [jordan, 'chats/open', line({studentName: 'JL'})], 'in their name': [jordan, 'chats/open', line({lastBy: 'maya'})], 'yesterday': [jordan, 'chats/open', line({lastAt: OLD})], 'an empty one': [jordan, 'chats/open', line({last: ''})], 'a very long one': [jordan, 'chats/open', line({last: x(501)})], 'a phone number': [jordan, 'chats/open', line({last: '617-555-0142'})], 'and mark it read for them': [jordan, 'chats/open', line({seenA: now()})], 'alum marks it read for the student': [maya, 'chats/open', line({lastBy: 'maya', seenS: now()})]});
const msg = (db, id, o = {}) => set(db, `chats/${id}/messages/n${++count}`, {by: 'jordan', text: 'Hello there', at: now(), ...o});
await each('message', a => msg(...a), {'while paused': [offkid, 'offopen', {by: 'offkid'}], 'email never confirmed': [fake, 'fakeopen', {by: 'fake'}], 'from someone else': [sam, 'open', {by: 'sam'}], 'before it opens': [jordan, 'asked'], 'something extra': [jordan, 'open', {hidden: true}], 'in their name': [jordan, 'open', {by: 'maya'}], 'yesterday': [jordan, 'open', {at: OLD}], 'an empty one': [jordan, 'open', {text: ''}], 'a very long one': [jordan, 'open', {text: x(501)}], 'an email': [jordan, 'open', {text: 'a@home.example'}]});
await each('message, change', a => upd(...a), {'the writer removes it': [maya, 'chats/open/messages/m', {hidden: true, text: ''}], 'teacher empties it but leaves it showing': [teach, 'chats/open/messages/m', {hidden: false, text: ''}], 'teacher changes who wrote it': [teach, 'chats/open/messages/m', {hidden: true, text: '', by: 'jordan'}]});
await settings({chats: false});
await each('while chats are turned off', f => f(), {'invite': () => set(jordan, 'chats/jordan_maya', chat()), 'say yes': () => upd(maya, 'chats/asked', {status: 'open'}), 'ask again': () => upd(jordan, 'chats/left', {status: 'asked', by: 'jordan', at: now()}), 'write': () => msg(jordan, 'open')});
await settings();
await yes('student: ask again after leaving', upd(jordan, 'chats/left', {status: 'asked', by: 'jordan', at: now()}));

/* the board */
const board = (o = {}, a = {}, id = 'n' + ++count) => batch(jordan, ['set', 'questions/' + id, question({state: 'waiting', ...o})], ['set', 'askers/' + id, {uid: 'jordan', name: 'Jordan L.', at: now(), ...a}]);
await each('post a question', ([o, a]) => board(o, a), {'something extra': [{by: 'jordan'}], 'too short': [{text: 'AP?'}], 'too long': [{text: x(281)}], 'with a handle in it': [{text: 'Follow me at @jordanlee please'}], 'no topic': [{topic: ''}], 'a very long topic': [{topic: x(41)}], 'the wrong grade': [{grade: 12}], 'votes already': [{same: 5}], 'answers already': [{answers: 2}], 'yesterday': [{at: OLD}], 'your full name': [{}, {name: 'Jordan Lee'}], 'something extra next to your name': [{}, {x: 1}], 'your name, yesterday': [{}, {at: OLD}]});
await no('ask without leaving a name for teachers', set(jordan, 'questions/noname', question({state: 'waiting'})));
await no("put your name on someone else's question", set(jordan, 'askers/alone', {uid: 'jordan', name: 'Jordan L.', at: now()}));
await no('leave a name without a question', set(jordan, 'askers/nothing', {uid: 'jordan', name: 'Jordan L.', at: now()}));
const same = (db, who, q, o = {}, s = {}) => batch(db, ['update', 'questions/' + q, {same: increment(1), ...o}], ['set', `same/${q}_${who}`, {q, uid: who, ...s}]);
await each('same question', a => same(...a), {'on one that is waiting': [jordan, 'jordan', 'wait1'], 'and change the words': [jordan, 'jordan', 'ok1', {text: 'Something else entirely?'}], 'count for two': [jordan, 'jordan', 'ok1', {same: increment(2)}], 'as an alum': [maya, 'maya', 'ok1'], 'something extra': [jordan, 'jordan', 'ok1', {}, {x: 1}], 'as someone else': [jordan, 'jordan', 'ok1', {}, {uid: 'sam'}]});
await no('same question: count without a name', upd(jordan, 'questions/ok1', {same: increment(1)}));
await no('same question: count again after saying it once', upd(sam, 'questions/ok1', {same: increment(1)}));
await each('same question, only the name', ([db, id, v]) => set(db, 'same/' + id, v), {'as an alum': [maya, 'ok1_maya', {q: 'ok1', uid: 'maya'}], 'under a made-up id': [jordan, 'zzz', {q: 'ok1', uid: 'jordan'}]});
await each('question', a => upd(...a), {'a student counts an answer': [jordan, 'questions/ok1', {answers: increment(1)}], 'an alum counts two answers': [maya, 'questions/ok1', {answers: increment(2)}], 'an alum changes the words': [maya, 'questions/ok1', {answers: increment(1), text: 'Something else entirely?'}], 'an alum counts one on a waiting question': [maya, 'questions/wait1', {answers: increment(1)}], 'a student puts it on the board': [jordan, 'questions/wait1', {state: 'ok'}],
  'a teacher makes up a state': [teach, 'questions/wait1', {state: 'odd'}], 'a teacher empties it': [teach, 'questions/wait1', {text: 'x'}], 'a teacher changes the grade': [teach, 'questions/wait1', {grade: 9}]});
await each('answer a question', o => set(maya, 'answers/n' + ++count, said(o)), {'something extra': {x: 1}, 'as someone else': {by: 'ethan'}, 'the wrong class': {cls: 2001}, 'one letter': {text: 'x'}, 'a book': {text: x(901)}, 'yesterday': {at: OLD}, 'hidden already': {hidden: true}, 'one that is waiting': {q: 'wait1'}});
await each('answer a question, as', ([db, by, name]) => set(db, 'answers/n' + ++count, said({by, name})), {'an alum nobody approved': [devon, 'devon', 'Devon Clarke'], 'a paused alum': [offold, 'offold', 'Offold X'], 'a student': [jordan, 'jordan', 'Jordan Lee'], 'an email never confirmed': [unv, 'unv', 'Unv X']});
await each('answer', a => upd(...a), {'hide your own': [maya, 'answers/a1', {hidden: true}], 'a teacher changes the words': [teach, 'answers/a1', {text: 'Changed'}], 'hidden: maybe': [teach, 'answers/a1', {hidden: 'maybe'}]});
await settings({checkQuestions: false});
await yes('question goes straight up when teachers turned checking off', board({state: 'ok'}));
await no('and never waits then', board({state: 'waiting'}));
await settings();

/* opportunities, events, reports, goodbyes */
await each('post an opportunity', o => set(maya, 'opps/n' + ++count, opp('maya', 'Maya Okafor', o)), {'something extra': {x: 1}, 'as someone else': {by: 'ethan'}, 'under another name': {byName: 'Ethan Park'}, 'no such kind': {type: 'party'}, 'a short title': {title: 'Lab'}, 'a very long title': {title: x(81)}, 'no place': {org: ''}, 'a very long place': {org: x(81)}, 'no date': {when: ''}, 'a very long date': {when: x(61)}, 'no such pay': {pay: 'Pizza'}, 'no grades': {grades: ''}, 'very long grades': {grades: x(41)}, 'a short description': {desc: 'Fun'}, 'a very long description': {desc: x(701)}, 'a link in it': {desc: 'Read all about it and sign up at https://example.com today'}, 'yesterday': {at: OLD}});
await no('waiting alum: post an opportunity', set(devon, 'opps/dev', opp('devon', 'Devon Clarke')));
await yes('alum: close your own opportunity', upd(maya, 'opps/wait', {state: 'closed'}));
await each('opportunity', a => upd(...a), {"close someone else's": [ethan, 'opps/ok', {state: 'closed'}], 'close your own while paused': [offold, 'opps/off', {state: 'closed'}], 'close it and change it': [maya, 'opps/ok', {state: 'closed', title: 'Changed'}], 'send it back to waiting': [maya, 'opps/ok', {state: 'waiting'}], 'a student approves': [jordan, 'opps/ok', {state: 'waiting'}], 'a teacher makes up a state': [teach, 'opps/ok', {state: 'odd'}], 'a teacher changes the words': [teach, 'opps/ok', {title: 'Changed'}]});
await each('add an event', o => set(teach, 'events/n' + ++count, night(o)), {'something extra': {x: 1}, 'a short title': {title: 'x'}, 'a very long title': {title: x(81)}, 'a date in words': {when: 'Friday'}, 'a very long end': {end: x(21)}, 'no place': {place: ''}, 'a very long place': {place: x(81)}, 'a very long description': {desc: x(501)}, 'too many speakers': {speakers: Array(13).fill('a')}});
await each('going', ([db, id, o]) => set(db, 'going/' + id, {event: 'e1', uid: 'jordan', name: 'Jordan L.', ...o}), {'as an alum': [maya, 'e1_maya', {uid: 'maya', name: 'Maya O.'}], 'under a made-up id': [jordan, 'zzz', {}], 'something extra': [jordan, 'e1_jordan', {x: 1}], 'as someone else': [jordan, 'e1_jordan', {uid: 'sam'}], 'your full name': [jordan, 'e1_jordan', {name: 'Jordan Lee'}], 'to nothing': [jordan, 'e9_jordan', {event: 'e9'}]});
await each('report', ([db, o]) => set(db, 'flags/n' + ++count, flag(o)), {'email never confirmed': [fake, {by: 'fake'}], 'while paused': [offkid, {by: 'offkid'}], 'something extra': [jordan, {x: 1}], 'as someone else': [jordan, {by: 'sam'}], 'no name': [jordan, {byName: ''}], 'a very long name': [jordan, {byName: x(91)}], 'no such kind': [jordan, {kind: 'odd'}], 'a very long pointer': [jordan, {ref: x(201)}], 'no reason': [jordan, {why: ''}], 'a very long reason': [jordan, {why: x(501)}], 'yesterday': [jordan, {at: OLD}], 'done already': [jordan, {done: true}]});
await yes('teacher: report something yourself', set(teach, 'flags/t1', flag({by: 'teach', byName: 'T', why: '', done: true, doneBy: T})));
await each('teacher, report', o => set(teach, 'flags/n' + ++count, flag({by: 'teach', byName: 'T', why: '', ...o})), {'something extra': {x: 1}, 'as someone else': {by: 'jordan'}, 'a very long reason': {why: x(701)}, 'yesterday': {at: OLD}});
await each('report, change', a => upd(...a), {'the reporter closes it': [jordan, 'flags/f1', {done: true}], 'a teacher changes the words': [teach, 'flags/f1', {why: 'Changed'}], 'done: maybe': [teach, 'flags/f1', {done: 'maybe'}]});
await yes('teacher: close a report', upd(teach, 'flags/f1', {done: true, doneBy: T}));
const bye = (db, id, o = {}) => set(db, 'leaving/' + id, {at: now(), name: 'Sam R.', email: 'sam' + SCHOOL, ...o});
await each('say goodbye', a => bye(...a), {'something extra': [sam, 'sam', {x: 1}], "with someone else's email": [sam, 'sam', {email: 'jordan' + SCHOOL}], 'yesterday': [sam, 'sam', {at: OLD}], 'a very long name': [sam, 'sam', {name: x(91)}], 'for someone else': [sam, 'jordan'], 'email never confirmed': [fake, 'fake', {email: 'fake' + SCHOOL}]});
await yes('teacher: clear a goodbye note', gone(teach, 'leaving/ethan'));

await env.cleanup();
console.log(`${good} of ${good + bad.length} checks passed`); bad.forEach(b => console.log(' ', b)); process.exit(bad.length ? 1 : 0);
