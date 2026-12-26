/* Northbound's emails. This runs on Google Apps Script, on the Google account that owns the Firebase project.
   Every 10 minutes it looks for news and tells people something is waiting, with a link.
   A student's name or words are never in an email. People read those in Northbound, where teachers can see them too.

   How to set it up: GO-LIVE.md, step 7. */

const PROJECT = 'your-firebase-project-id';
const LINK = 'https://gagmeliksetyan-creator.github.io/NorthBound-Alumni/app/';

/* Run this once. It asks for permission, then starts the clock. Running it again is safe. */
function start() {
  stop();
  const now = new Date().toISOString();
  ['requests', 'chats', 'pages', 'flags'].forEach(k => PropertiesService.getScriptProperties().setProperty(k, now));
  PropertiesService.getScriptProperties().setProperty('slow', String(Date.now()));
  ScriptApp.newTrigger('news').timeBased().everyMinutes(10).create();
  ScriptApp.newTrigger('weekly').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(8).create();
  ScriptApp.newTrigger('teachers').timeBased().everyDays(1).atHour(7).create();
  ScriptApp.newTrigger('slow').timeBased().everyDays(1).atHour(16).create();
}
/* Run this to stop every email */
function stop() { ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t)); }

/* ---------- alumni who want to hear about every request, and anyone whose page was checked ---------- */
function news() {
  worry();
  /* nearly out of emails for today: wait, so nobody is skipped */
  if (MailApp.getRemainingDailyQuota() < 20) return;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    const waiting = {}, add = (id, k) => { waiting[id] = waiting[id] || {asks: 0, chats: 0}; waiting[id][k]++; };
    after('requests', 'requests', 'at', r => { if (r.status === 'sent') add(r.to, 'asks'); });
    after('chats', 'chats', 'at', c => { if (c.status === 'asked' && c.by === c.student) add(c.alum, 'chats'); });
    Object.keys(waiting).forEach(id => {
      const u = one('users/' + id), w = waiting[id];
      if (!u || u.off || u.notify !== 'each') return;
      const what = [w.asks && (w.asks === 1 ? 'a question' : w.asks + ' questions'), w.chats && (w.chats === 1 ? 'a chat request' : w.chats + ' chat requests')].filter(Boolean).join(' and ');
      mail(u.email, `You have ${what} on Northbound`, `Hi ${u.first},\n\nSomeone at Newton North sent you ${what}. A few sentences back is plenty.\n\n${LINK}\n\nToo busy right now? Tap "Not this time", or take a break in the You tab.`);
    });
    after('pages', 'users', 'checkedAt', (u, id) => {
      const props = PropertiesService.getScriptProperties();
      if (u.off) return;
      if (u.why) return mail(u.email, 'A teacher left a note about your Northbound page', `Hi ${u.first},\n\nA teacher looked at your page and left you a note. Read it, change what you need to, and send it again here:\n\n${LINK}`);
      const page = one('alumni/' + id);
      if (!page || !page.live || props.getProperty('up ' + id)) return;
      props.setProperty('up ' + id, '1');
      mail(u.email, 'Your Northbound page is up', `Hi ${u.first},\n\nA teacher checked your page, and students can find you now.\n\n${LINK}\n\n${{each: "We'll email you when someone asks you something.", weekly: "We'll email you once a week if something is waiting."}[u.notify] || "You turned emails off, so check back now and then."} You can change that in the You tab.`);
    });
  } finally { lock.releaseLock(); }
}

/* ---------- reports, and students who sound like they could get hurt: every teacher, day or night, weekends too ---------- */
function worry() {
  let n = 0, other = 0;
  after('flags', 'flags', 'at', f => { if (f.done) return; if (String(f.why).indexOf('Northbound noticed this: ') === 0) n++; else other++; });
  if (!n && !other) return;
  const them = all('teachers');
  if (!n) return them.forEach(t => mail(t.id, other === 1 ? 'Someone reported something on Northbound' : other + ' new reports on Northbound', `Hi,\n\nSomeone asked a teacher to look at something. It's under Reports in your Waiting tab.\n\n${LINK}`));
  them.forEach(t => mail(t.id, 'Please check on a student today', `Hi,\n\n${n === 1 ? 'A student' : n + ' students'} wrote something on Northbound that sounds like they could get hurt. Please open Northbound now and read it. It's at the top of your Waiting tab, with the student's name.\n\n${LINK}\n\nIf you think someone is in danger right now, call 911. Tell a counselor either way. Another teacher may be on it already, so check with each other.`));
}

/* ---------- alumni who picked "Once a week" ---------- */
function weekly() {
  const n = {};
  same('requests', 'status', 'sent').concat(same('requests', 'status', 'seen')).forEach(r => { n[r.data.to] = (n[r.data.to] || 0) + 1; });
  Object.keys(n).forEach(id => {
    const u = one('users/' + id), one1 = n[id] === 1;
    if (u && !u.off && u.notify === 'weekly') mail(u.email, one1 ? 'A question is waiting on Northbound' : n[id] + ' questions are waiting on Northbound', `Hi ${u.first},\n\n${one1 ? 'One student is' : n[id] + ' students are'} waiting for an answer from you.\n\n${LINK}`);
  });
}

/* ---------- one reminder, four days later, to alumni who hear about every request. Never a second one about the same question. ---------- */
function slow() {
  if (MailApp.getRemainingDailyQuota() < 20) return;
  const DAY = 864e5, props = PropertiesService.getScriptProperties(), now = Date.now(), last = Number(props.getProperty('slow')) || now - DAY, n = {};
  same('requests', 'status', 'sent').concat(same('requests', 'status', 'seen')).forEach(r => { const due = new Date(r.data.at).getTime() + 4 * DAY; if (due > last && due <= now) n[r.data.to] = (n[r.data.to] || 0) + 1; });
  props.setProperty('slow', String(now));
  Object.keys(n).forEach(id => {
    const u = one('users/' + id), page = one('alumni/' + id), one1 = n[id] === 1;
    if (!u || u.off || u.notify !== 'each' || !page || page.state === 'paused') return;
    mail(u.email, one1 ? 'A question is still waiting on Northbound' : n[id] + ' questions are still waiting on Northbound', `Hi ${u.first},\n\n${one1 ? 'A student at Newton North asked you something four days ago and is still waiting.' : n[id] + ' questions from Newton North have been waiting for you for four days.'} Two or three sentences is plenty.\n\n${LINK}\n\nCan't do it? Tap "Not this time" and they'll find someone else. We won't remind you about ${one1 ? 'this one' : 'these'} again.`);
  });
}

/* ---------- teachers, on weekdays, and only when something is waiting ---------- */
function teachers() {
  if ([0, 6].includes(new Date().getDay())) return;
  const list = [
    [same('flags', 'done', false), 'report', 'reports'],
    [same('alumni', 'state', 'waiting'), 'new alum to check', 'new alumni to check'],
    [all('edits'), 'changed page to check', 'changed pages to check'],
    [same('questions', 'state', 'waiting'), 'question for the Q&A board', 'questions for the Q&A board'],
    [same('opps', 'state', 'waiting'), 'opportunity to check', 'opportunities to check'],
    [same('requests', 'status', 'time'), 'call that needs a link', 'calls that need a link'],
    [all('leaving'), 'person who left and needs to be erased', 'people who left and need to be erased']
  ].filter(x => x[0].length);
  if (!list.length) return;
  const lines = list.map(([rows, a, b]) => `${rows.length} ${rows.length === 1 ? a : b}`).join('\n');
  all('teachers').forEach(t => mail(t.id, 'Waiting for you on Northbound', `Good morning,\n\n${lines}\n\n${LINK}`));
}

/* ---------- the plumbing ---------- */
/* one bad address must not stop everyone else's email */
function mail(to, subject, body) { try { MailApp.sendEmail({to, subject, body, name: 'Northbound'}); } catch (e) { console.error(to, e.message); } }

/* everything newer than last time, oldest first. The time is kept exactly as Google wrote it, so nothing comes twice. */
function after(key, folder, field, fn) {
  const props = PropertiesService.getScriptProperties(), since = props.getProperty(key);
  if (!since) return props.setProperty(key, new Date().toISOString());
  const rows = ask({from: [{collectionId: folder}], where: {fieldFilter: {field: {fieldPath: field}, op: 'GREATER_THAN', value: {timestampValue: since}}}, orderBy: [{field: {fieldPath: field}, direction: 'ASCENDING'}]});
  rows.forEach(r => fn(r.data, r.id));
  if (rows.length) props.setProperty(key, rows[rows.length - 1].data[field]);
}
function same(folder, field, v) { return ask({from: [{collectionId: folder}], where: {fieldFilter: {field: {fieldPath: field}, op: 'EQUAL', value: typeof v === 'boolean' ? {booleanValue: v} : {stringValue: v}}}}); }
function all(folder) { return ask({from: [{collectionId: folder}]}); }
function ask(query) { return call(':runQuery', {structuredQuery: query}).filter(r => r.document).map(r => row(r.document)); }
function one(path) { const d = call('/' + path); return d && row(d).data; }
function call(path, body) {
  const r = UrlFetchApp.fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents${path}`, Object.assign({method: 'get', muteHttpExceptions: true, headers: {Authorization: 'Bearer ' + ScriptApp.getOAuthToken()}}, body ? {method: 'post', contentType: 'application/json', payload: JSON.stringify(body)} : {}));
  if (r.getResponseCode() === 404 && !body) return null;
  if (r.getResponseCode() >= 300) throw new Error(r.getContentText().slice(0, 400));
  return JSON.parse(r.getContentText());
}
/* Google sends {stringValue: 'x'} for every value. This makes it plain x. */
function row(d) { const data = {}; Object.keys(d.fields || {}).forEach(k => { data[k] = Object.values(d.fields[k])[0]; }); return {id: decodeURIComponent(d.name.split('/').pop()), data}; }
