/* Runs firebase/emails.gs outside Google: the database is Google's real test server, only sending is a stand-in.
   node emails.test.mjs */
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';

const PID = 'demo-mail', BASE = `http://127.0.0.1:8180/v1/projects/${PID}/databases/(default)/documents`;
const sent = [], props = {}, triggers = [];
let quota = 100, day = 3, good = 0; const bad = [];
const ok = (what, v) => { v ? good++ : bad.push(what); };
const say = v => typeof v === 'boolean' ? {booleanValue: v} : typeof v === 'number' ? {integerValue: String(v)} : v instanceof Date ? {timestampValue: v.toISOString()} : {stringValue: v};
const put = async (path, data) => { const r = await fetch(BASE + '/' + path, {method: 'PATCH', headers: {Authorization: 'Bearer owner'}, body: JSON.stringify({fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, say(v)]))})}); if (!r.ok) throw new Error(await r.text()); };
await fetch(`http://127.0.0.1:8180/emulator/v1/projects/${PID}/databases/(default)/documents`, {method: 'DELETE'});

class Day extends Date { getDay() { return day; } }
const world = {
  console: {error: (...a) => sent.push({error: a.join(' ')})}, JSON, Object, Number, Error, decodeURIComponent, Date: Day,
  PropertiesService: {getScriptProperties: () => ({getProperty: k => props[k] ?? null, setProperty: (k, v) => { props[k] = String(v); }})},
  LockService: {getScriptLock: () => ({tryLock: () => true, releaseLock() {}})},
  MailApp: {getRemainingDailyQuota: () => quota, sendEmail: m => { if (/bad address/.test(m.to)) throw new Error('Invalid email'); quota--; sent.push(m); }},
  ScriptApp: {
    WeekDay: {MONDAY: 'MONDAY'}, getOAuthToken: () => 'owner', getProjectTriggers: () => [...triggers], deleteTrigger: t => triggers.splice(triggers.indexOf(t), 1),
    newTrigger: fn => { const t = {fn}, c = {timeBased: () => c, everyMinutes: n => (t.every = n + 'm', c), onWeekDay: d => (t.day = d, c), atHour: h => (t.hour = h, c), everyDays: n => (t.every = n + 'd', c), create: () => triggers.push(t)}; return c; }
  },
  /* Apps Script waits for each answer, so this does too */
  UrlFetchApp: {fetch: (url, o) => {
    const [body, code] = execFileSync('curl', ['-s', '-w', '\n%{http_code}', '-X', o.method.toUpperCase(), ...Object.entries(o.headers).flatMap(([k, v]) => ['-H', `${k}: ${v}`]), ...(o.contentType ? ['-H', 'Content-Type: ' + o.contentType] : []), ...(o.payload ? ['--data-binary', o.payload] : []), url.replace('https://firestore.googleapis.com/v1', 'http://127.0.0.1:8180/v1')], {encoding: 'utf8'}).split(/\n(?=\d+$)/);
    return {getResponseCode: () => +code, getContentText: () => body};
  }}
};
vm.createContext(world);
vm.runInContext(readFileSync(process.argv[2] || new URL('../emails.gs', import.meta.url), 'utf8').replace("'your-firebase-project-id'", `'${PID}'`) + '\n;globalThis.G = {start, stop, news, weekly, teachers, slow};', world);
const G = world.G, take = () => sent.splice(0);

/* people */
const user = (id, first, notify, more = {}) => put('users/' + id, {role: 'alum', first, last: 'X', email: first.toLowerCase() + '@home.example', notify, off: false, ...more});
await user('maya', 'Maya', 'each'); await user('daniel', 'Daniel', 'weekly'); await user('priya', 'Priya', 'none'); await user('omar', 'Omar', 'each', {off: true}); await user('lee', 'Lee', 'each', {email: 'bad address'});
await put('teachers/ms.alvarez@school.example', {name: 'Ms. Alvarez'});
const ask = (id, to, at = new Date(), more = {}) => put('requests/' + id, {from: 'jordan', fromName: 'Jordan L.', to, toName: 'x', type: 'q', msg: 'How did you pick a major?', status: 'sent', at, ...more});
await ask('old', 'maya', new Date(Date.now() - 864e5));

G.start(); G.start();
ok('four timers, even when started twice', triggers.length === 4 && triggers.map(t => t.fn).join() === 'news,weekly,teachers,slow');
G.news(); ok('nothing about yesterday', take().length === 0);

await new Promise(r => setTimeout(r, 20));
await ask('r1', 'maya'); await ask('r2', 'maya'); await ask('r3', 'daniel'); await ask('r4', 'priya'); await ask('r5', 'omar'); await ask('r6', 'lee');
await put('chats/jordan_maya', {student: 'jordan', studentName: 'Jordan L.', alum: 'maya', alumName: 'Maya X', by: 'jordan', status: 'asked', at: new Date()});
G.news();
let m = take();
ok('one email for all three', m.filter(x => x.to === 'maya@home.example').length === 1 && m.find(x => x.to).subject === 'You have 2 questions and a chat request on Northbound');
ok('only the person who wants every one', m.filter(x => x.to).length === 1);
ok('a bad address stops nobody', m.some(x => x.error));
ok('no student name or words in any email', !m.some(x => /Jordan|major/.test(JSON.stringify(x))));
console.log('---\n' + m.find(x => x.to).subject + '\n' + m.find(x => x.to).body + '\n---');
G.news(); G.news(); ok('nothing comes twice', take().length === 0);

/* an alum inviting a student is not news for the alum */
await put('chats/sam_maya', {student: 'sam', alum: 'maya', by: 'maya', status: 'asked', at: new Date()}); G.news(); ok('no email about your own invitation', take().length === 0);

/* pages */
await put('alumni/maya', {first: 'Maya', state: 'no', live: false}); await user('maya', 'Maya', 'each', {why: 'Which year did you play?', checkedAt: new Date()}); G.news();
m = take(); ok('a note from a teacher', m.length === 1 && /left a note/.test(m[0].subject));
await put('alumni/maya', {first: 'Maya', state: 'ok', live: true}); await user('maya', 'Maya', 'each', {why: '', checkedAt: new Date()}); G.news();
m = take(); ok('your page is up', m.length === 1 && /page is up/.test(m[0].subject) && /when someone asks/.test(m[0].body));
console.log(m[0]?.body + '\n---');
await user('maya', 'Maya', 'each', {why: '', checkedAt: new Date()}); G.news(); ok('but only the first time', take().length === 0);
await put('alumni/daniel', {first: 'Daniel', state: 'ok', live: true}); await user('daniel', 'Daniel', 'weekly', {why: '', checkedAt: new Date()}); G.news(); m = take(); ok('weekly people hear that it is weekly', m.length === 1 && /once a week/.test(m[0].body));

/* out of emails for today */
quota = 5; await ask('r7', 'maya'); G.news(); ok('waits when nearly out of emails', take().length === 0);
quota = 100; G.news(); m = take(); ok('and sends it the next day', m.length === 1 && m[0].subject === 'You have a question on Northbound');

/* a student who sounds like they could get hurt: every teacher, right away, even on a weekend and even when alumni emails have to wait */
await put('teachers/mr.chen@school.example', {name: 'Mr. Chen'});
day = 6; quota = 10; await put('flags/w1', {by: 'jordan', byName: 'Jordan L.', kind: 'chat', ref: 'x', why: 'Northbound noticed this: I want to disappear', at: new Date(), done: false});
await put('flags/w2', {by: 'maya', byName: 'Maya X', kind: 'chat', ref: 'x', why: 'He keeps asking for my number', at: new Date(), done: false}); G.news(); m = take();
ok('every teacher hears about it at once', m.length === 2 && m.every(x => x.subject === 'Please check on a student today') && m.map(x => x.to).sort().join() === 'mr.chen@school.example,ms.alvarez@school.example');
ok('without the name or the words', !/Jordan|disappear|number/.test(JSON.stringify(m)));
console.log(m[0]?.body + '\n---');
G.news(); ok('and only once', take().length === 0);
await put('flags/w3', {by: 'jordan', byName: 'Jordan L.', kind: 'chat', ref: 'x', why: 'He keeps asking for my number', at: new Date(), done: false}); G.news(); m = take(); ok('an ordinary report comes right away too, in other words', m.length === 2 && m.every(x => x.subject === 'Someone reported something on Northbound') && !/Jordan|number/.test(JSON.stringify(m)));
await put('flags/w1', {by: 'jordan', why: 'Northbound noticed this: I want to disappear', at: new Date(), done: true}); await put('flags/w2', {by: 'maya', why: 'x', at: new Date(), done: true}); await put('flags/w3', {by: 'jordan', why: 'x', at: new Date(), done: true}); G.news(); ok('not for one that is done', take().length === 0);
day = 3; quota = 100;

/* once a week */
await ask('r8', 'daniel', new Date(), {status: 'seen'}); await ask('r9', 'daniel', new Date(), {status: 'replied'});
G.weekly(); m = take(); ok('once a week, only what still waits', m.length === 1 && m[0].to === 'daniel@home.example' && /^2 questions/.test(m[0].subject));

/* one reminder, four days later */
const back = d => new Date(Date.now() - d * 864e5), pass = d => { props.slow = String(Number(props.slow) - d * 864e5); };
await put('alumni/priya', {first: 'Priya', state: 'ok', live: true}); await user('zoe', 'Zoe', 'each'); await put('alumni/zoe', {first: 'Zoe', state: 'paused', live: true});
G.slow(); ok('no reminder for something new', take().length === 0);
pass(1); await ask('s1', 'maya', back(4.2)); await ask('s2', 'maya', back(4.5), {status: 'seen'}); await ask('s3', 'maya', back(4.3), {status: 'replied'}); await ask('s4', 'daniel', back(4.2)); await ask('s5', 'priya', back(4.2)); await ask('s6', 'omar', back(4.2)); await ask('s7', 'zoe', back(4.2)); await ask('s8', 'maya', back(2)); await ask('s9', 'maya', back(9));
G.slow(); m = take(); ok('one reminder about the two that are four days old, and only for people who want every email', m.length === 1 && m[0].to === 'maya@home.example' && m[0].subject === '2 questions are still waiting on Northbound');
ok('no name or words in the reminder', !/Jordan|major/.test(JSON.stringify(m))); console.log(m[0]?.body + '\n---');
G.slow(); ok('never a second reminder', take().length === 0);
await ask('s1', 'maya', back(4.2), {status: 'replied'}); await ask('s2', 'maya', back(4.5), {status: 'no'}); pass(3); await ask('s8', 'maya', back(4.1)); quota = 5; G.slow(); ok('waits when nearly out of emails', take().length === 0); quota = 100; G.slow(); m = take(); ok('and still sends it later', m.length === 1 && m[0].subject === 'A question is still waiting on Northbound');

/* teachers */
G.teachers(); ok('no email when nothing waits', take().length === 0);
await put('alumni/new1', {state: 'waiting'}); await put('alumni/new2', {state: 'waiting'}); await put('flags/f1', {done: false}); await put('flags/f2', {done: true}); await put('edits/maya', {first: 'Maya'}); await ask('r10', 'maya', new Date(), {status: 'time'});
day = 6; G.teachers(); ok('not on a Saturday', take().length === 0);
day = 1; G.teachers(); m = take(); ok('teachers get a short list', m.length === 2 && m.some(x => x.to === 'ms.alvarez@school.example') && /1 report\n2 new alumni to check\n1 changed page to check\n1 call that needs a link/.test(m[0].body));
console.log(m[0]?.body + '\n---');
G.stop(); ok('stop() stops everything', triggers.length === 0);
console.log(`${good} good, ${bad.length} wrong`, bad);
