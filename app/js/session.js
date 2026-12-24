/* Who is signed in, what they may see, and keeping it up to date. No screens in here. */
const blank = () => ({user: null, stage: 'start', role: '', acct: null, page: null, edit: null, load: null, site: {chats: true, checkQuestions: true, signups: true, calls: false},
  alumni: [], requests: [], chats: [], questions: [], answers: [], opps: [], events: [], going: [], thanks: [], same: [], askers: [], mine: [], users: [], edits: [], teachers: [], flags: [], leaving: []});

/* changed(what) runs after every update. Stages:
   out, start, new-student, new-alum, closed (sign-ups are off), off (paused by a teacher), waiting (for a teacher), in */
export function session(db, changed, trouble = console.warn) {
  const s = {D: blank()}, isSchool = mail => mail.endsWith('@' + db.school);
  let turn = 0, always = [], feeds = [], fedAs = '';
  const stopFeeds = () => { feeds.forEach(f => f()); feeds = []; fedAs = ''; };
  const stop = () => { stopFeeds(); always.forEach(f => f()); always = []; };
  const set = (k, v) => { s.D[k] = v; changed(k); };
  const stage = v => { if (s.D.stage !== v) set('stage', v); };
  /* a list that keeps itself up to date. If it's ever refused or cut off, it tries again a few times. */
  function feed(k, folder, where, opt) {
    const mineNow = feeds;
    let off = null, wait = 0, tries = 0;
    const go = () => { off = db.list(folder, where, rows => { tries = 0; set(k, rows); if (k === 'askers' || k === 'questions') mine(); }, e => { trouble(e); if (tries < 5 && mineNow === feeds) wait = setTimeout(() => { if (mineNow === feeds) go(); }, 800 * 2 ** tries++); }, opt); };
    feeds.push(() => { clearTimeout(wait); off?.(); });
    go();
  }

  /* your own questions that aren't on the board (yet) */
  async function mine() {
    const D = s.D;
    if (D.role !== 'student') return;
    const off = D.askers.filter(a => !D.questions.some(q => q.id === a.id)), rows = await Promise.all(off.map(a => db.get('questions/' + a.id).catch(() => null)));
    if (s.D === D) set('mine', rows.filter(q => q && !D.questions.some(x => x.id === q.id)));
  }
  function feedStudent(id) {
    feed('alumni', 'alumni', {live: true}); feed('requests', 'requests', {from: id}); feed('chats', 'chats', {student: id});
    feed('questions', 'questions', {state: 'ok'}); feed('answers', 'answers', {hidden: false}); feed('askers', 'askers', {uid: id}); feed('same', 'same', {uid: id}); feed('thanks', 'thanks', {from: id});
    feed('opps', 'opps', {state: 'ok'}); feed('events', 'events'); feed('going', 'going', {uid: id});
  }
  function feedAlum(id) {
    feed('alumni', 'alumni', {live: true}); feed('requests', 'requests', {to: id}); feed('chats', 'chats', {alum: id});
    feed('questions', 'questions', {state: 'ok'}); feed('answers', 'answers', {hidden: false}); feed('opps', 'opps', {by: id}); feed('events', 'events');
    feeds.push(db.watch('edits/' + id, v => set('edit', v), trouble), db.watch('load/' + id, v => set('load', v), trouble));
  }
  function feedTeacher() {
    for (const k of ['alumni', 'users', 'edits', 'chats', 'questions', 'askers', 'answers', 'opps', 'events', 'leaving', 'teachers']) feed(k, k);
    feed('requests', 'requests', {}, {by: 'at', latest: 400}); feed('flags', 'flags', {done: false});
  }
  const feedAs = (role, fn, id) => { if (fedAs === role) return; stopFeeds(); fedAs = role; fn(id); };

  db.onUser(async user => {
    const n = ++turn;
    stop();
    s.D = blank(); s.D.user = user;
    if (!user) return stage('out');
    changed('stage');
    const teacher = await db.get('teachers/' + user.email).catch(() => null);
    if (n !== turn) return;
    always.push(db.watch('site/settings', v => { if (v) { const {id, ...rest} = v; set('site', {...blank().site, ...rest}); } if (['new-alum', 'closed'].includes(s.D.stage)) stage(s.D.site.signups ? 'new-alum' : 'closed'); }, trouble));
    if (teacher) { s.D.role = 'teacher'; s.D.user = {...user, name: teacher.name || user.name}; feedAs('teacher', feedTeacher); return stage('in'); }
    let pageStop = null;
    always.push(() => pageStop?.());
    always.push(db.watch('users/' + user.uid, acct => {
      if (n !== turn) return;
      s.D.acct = acct; s.D.role = acct ? acct.role : '';
      if (!acct || acct.off) { stopFeeds(); pageStop?.(); pageStop = null; s.D.page = null; return stage(acct ? 'off' : isSchool(user.email) ? 'new-student' : s.D.site.signups ? 'new-alum' : 'closed'); }
      if (acct.role === 'student') { feedAs('student', feedStudent, user.uid); stage('in'); return changed('acct'); }
      changed('acct');
      pageStop ||= db.watch('alumni/' + user.uid, page => {
        if (n !== turn || !s.D.acct) return;
        s.D.page = page;
        if (page && page.live) { feedAs('alum', feedAlum, user.uid); stage('in'); } else { stopFeeds(); stage(page ? 'waiting' : 'new-alum'); }
        changed('page');
      }, trouble);
    }, trouble));
  });
  return s;
}
