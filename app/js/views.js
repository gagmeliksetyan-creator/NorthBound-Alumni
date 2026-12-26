/* What every tab looks like. Each view has a shell that's drawn once, and parts that are redrawn when something changes. */
import {sounds, care, NOTICED} from './care.js';
import {CLUBS, FIELD, FIELDS, OPEN, kindsOn, TOPICS, YEAR, OTYPE, CAPS, NOTIFY, TOO} from './lists.js';
import {find, fits} from './find.js';
import {esc, icon, face, kidFace, yr, chip, seg, count, and, lower, norm, ago, said, soon, clock, callTime, callWhen, dayGap, cap, longest, DAY} from './ui.js';

/* ---------- finding things ---------- */
export const alumOf = (D, id) => D.alumni.find(a => a.id === id);
export const shared = (D, a) => D.acct?.clubs ? a.clubs.filter(c => D.acct.clubs.includes(c)) : [];
const score = (D, a) => shared(D, a).length * 3 + (D.acct?.fields?.includes(a.field) ? 2 : 0) + (a.status === 'college' ? 1 : 0) - (a.state === 'paused' ? 6 : 0);
export const ranked = (D, list) => [...list].sort((x, y) => score(D, y) - score(D, x) || y.cls - x.cls);
export const chatLive = c => ['asked', 'open'].includes(c.status);
export const unread = (D, c) => c.status === 'open' && c.lastBy && c.lastBy !== D.user.uid && (c.lastAt || 0) > ((c.student === D.user.uid ? c.seenS : c.seenA) || 0);
export const forMe = (D, c) => c.status === 'asked' && c.by !== D.user.uid;
export const queue = D => ({
  flags: D.flags, pages: D.alumni.filter(a => a.state === 'waiting'), edits: D.edits, questions: D.questions.filter(q => q.state === 'waiting'), opps: D.opps.filter(o => o.state === 'waiting'), calls: D.requests.filter(r => r.status === 'time'), leaving: D.leaving
});
export const waiting = D => Object.values(queue(D)).reduce((n, l) => n + l.length, 0);

/* ---------- pieces ---------- */
export function row(D, a) {
  const s = shared(D, a);
  return `<button type="button" class="row" data-alum="${esc(a.id)}">${face(a)}<span class="row-main"><span class="row-name">${esc(a.first)} ${esc(a.last)} ${yr(a.cls)}</span><span class="row-now">${esc(a.now)}</span><span class="row-meta">${a.state === 'paused' ? 'Taking a break' : s.length ? `<b>You too: ${esc(s.join(', '))}</b>` : esc(a.clubs.join(', '))}</span></span></button>`;
}
const card = (D, a) => { const s = shared(D, a); return `<button type="button" class="yb" data-alum="${esc(a.id)}">${face(a, 'xl')}<span class="yb-name">${esc(a.first)} ${esc(a.last)} ${yr(a.cls)}</span><span class="yb-now">${esc(a.now)}</span><span class="yb-tags">${s.length ? `<b>You too: ${esc(s.join(', '))}</b>` : esc(a.clubs.join(', '))}</span></button>`; };
/* the alum's page the way students will see it, small */
export const pageCard = a => `<div class="yb">${face(a, 'xl')}<span class="yb-name${a.first ? '' : ' ph'}">${esc(a.first ? a.first + ' ' + a.last : 'Your name')} ${yr(a.cls)}</span><span class="yb-now${a.now ? '' : ' ph'}">${esc(a.now || 'What you do now')}</span>${a.clubs?.length ? `<span class="yb-tags">${esc(a.clubs.join(', '))}</span>` : ''}${a.ask?.length ? `<span class="pv"><b>Ask about</b>${esc(a.ask.join(', '))}</span>` : ''}${a.open?.length ? `<span class="pv"><b>Open to</b>${esc(a.open.map(o => OPEN[o].label).join(', '))}</span>` : ''}${a.note ? `<span class="pv">${esc(a.note)}</span>` : ''}</div>`;
const none = (title, text, btn = '') => `<div class="empty"><h2>${esc(title)}</h2><p>${esc(text)}</p>${btn ? `<div class="btns">${btn}</div>` : ''}</div>`;
const kindOf = r => r.type === 'opp' ? r.oppTitle : OPEN[r.type].label;
const STEP = {sent: 1, seen: 2, time: 2, replied: 3, booked: 3};
const SAYS = {sent: 'Sent', seen: 'Seen', time: 'Time offered', replied: 'Replied', booked: 'Call booked', no: 'Not this time', canceled: 'Taken back', closed: 'Closed'};

/* who else could answer: people whose page covers the same topic, then the same kind of work. Never someone you already asked. */
const others = (D, r) => {
  const to = alumOf(D, r.to), asked = D.requests.map(x => x.to), on = fits(D.alumni, r.topic || ''), fit = a => (on.get(a.id) || 0) * 2 + (a.field === to?.field ? 2 : 0);
  return D.alumni.filter(a => !asked.includes(a.id) && a.state !== 'paused' && a.open.some(o => o !== 'chat') && fit(a)).sort((x, y) => fit(y) + shared(D, y).length - fit(x) - shared(D, x).length || y.cls - x.cls).slice(0, 2);
};
/* a request, the way the student who sent it sees it */
function myRequest(D, r) {
  const a = alumOf(D, r.to), F = esc(r.toName.split(' ')[0]), n = STEP[r.status], thanked = D.thanks.some(t => t.to === r.to);
  const open = ['sent', 'seen', 'time'].includes(r.status), answered = r.reply || ['time', 'booked'].includes(r.status);
  const stuck = r.status === 'no' ? `${F} can't take this one.` : ['sent', 'seen'].includes(r.status) && Date.now() - r.at > 4 * DAY ? 'No answer yet. People get busy.' : '', also = stuck && r.type !== 'opp' ? others(D, r) : [];
  return `<article class="req">
    <div class="req-head"><button type="button" class="req-who" ${a ? `data-alum="${esc(r.to)}"` : 'disabled'}>${face(a || {first: r.toName, last: r.toName.split(' ')[1]}, 'sm')}<span><b>${esc(r.toName)}</b><span class="muted">${esc(kindOf(r))}, sent ${ago(r.at)}</span></span></button><span class="st">${SAYS[r.status]}</span></div>
    ${r.topic ? `<p class="req-topic">${esc(r.topic)}</p>` : ''}<p class="req-msg">${esc(r.msg)}</p>
    ${n ? `<ol class="steps" aria-label="Progress">${(r.type === 'call' && r.status !== 'replied' ? ['Sent', 'Seen', 'Call booked'] : ['Sent', 'Seen', 'Replied']).map((s, i) => `<li class="${i < n ? 'done' : ''}">${s}</li>`).join('')}</ol>` : ''}
    ${r.status === 'time' ? `<div class="booked"><b>${F} can talk ${esc(callWhen(r.callAt))}</b>A teacher is setting up the video link. It shows up right here.</div>` : ''}
    ${r.status === 'booked' ? `<div class="booked"><b>${esc(callTime(r.callAt))}</b>15 minutes on Google Meet, set up by a teacher.<div class="btns"><a class="btn dark" href="${esc(r.link)}" target="_blank" rel="noopener">${icon('video')}Join the call</a></div></div>` : ''}
    ${r.reply ? `<div class="reply"><p class="reply-who">${F} replied</p><p>${esc(r.reply)}</p><div class="btns">${a ? `<button type="button" class="thx" data-do="thank" data-id="${esc(r.to)}" aria-pressed="${thanked}"${thanked ? ' disabled' : ''}>${icon('heart')}${thanked ? 'Thanked' : 'Thank ' + F}</button>` : ''}${a?.open.includes('chat') && !D.chats.some(c => c.alum === r.to && chatLive(c)) ? `<button type="button" class="thx" data-do="invite" data-id="${esc(r.to)}">${icon('chat2')}Ask to chat</button>` : ''}</div></div>` : ''}
    ${stuck ? `<p class="wait">${stuck} ${also.length ? 'Ask someone else too:' : 'Try someone else, or ask on the Q&amp;A board.'}</p>${also.length ? `<div class="also">${also.map(o => `<button type="button" class="req-who" data-alum="${esc(o.id)}">${face(o, 'sm')}<span><b>${esc(o.first)} ${esc(o.last)}</b><span class="muted">${esc(o.now)}</span></span></button>`).join('')}</div>` : ''}` : ''}
    ${r.status === 'closed' ? '<p class="wait">A teacher closed this request. Ask them if you want to know why.</p>' : ''}
    ${open || answered ? `<div class="btns quiet">${open ? `<button type="button" class="link" data-do="takeBack" data-id="${esc(r.id)}">Take it back</button>` : ''}${answered ? `<button type="button" class="link low" data-do="report" data-kind="request" data-ref="${esc(r.id)}">Report</button>` : ''}</div>` : ''}
  </article>`;
}
/* the same request, the way the alum sees it */
function theirRequest(D, r) {
  const open = ['sent', 'seen'].includes(r.status), c = D.chats.find(x => x.student === r.from), F = esc(r.fromName.split(' ')[0]);
  return `<article class="req">
    <div class="req-head"><span class="req-who">${kidFace(r.fromName, 'sm')}<span><b>${esc(r.fromName)}</b><span class="muted">${cap(YEAR[r.fromGrade])}${r.fromClubs.length ? '. ' + esc(r.fromClubs.slice(0, 3).join(', ')) : ''}</span></span></span><span class="st">${open ? cap(ago(r.at).replace(/^on /, '')) : SAYS[r.status]}</span></div>
    <p class="req-topic">${esc(kindOf(r))}${r.topic ? ', ' + esc(lower(r.topic)) : ''}</p><p class="req-msg">${esc(r.msg)}</p>${sounds(r.msg) ? care().alum(F) : ''}
    ${r.free?.length ? `<p class="req-free">Free ${esc(and(r.free.map(lower)))}</p>` : ''}
    ${r.reply ? `<div class="reply"><p class="reply-who">You replied</p><p>${esc(r.reply)}</p></div>` : ''}
    ${r.status === 'time' ? `<div class="booked"><b>${esc(callTime(r.callAt))}</b>A teacher is setting up the video link. It shows up right here.</div>` : ''}
    ${r.status === 'booked' ? `<div class="booked"><b>${esc(callTime(r.callAt))}</b>15 minutes on Google Meet, set up by a teacher.<div class="btns"><a class="btn dark" href="${esc(r.link)}" target="_blank" rel="noopener">${icon('video')}Join the call</a></div></div>` : ''}
    ${open && r.type === 'call' && !D.site.calls ? '<p class="wait">Calls are off right now. You can still answer in writing.</p>' : ''}
    ${open ? `<div class="btns">${r.type === 'call' && D.site.calls ? `<button type="button" class="btn dark" data-do="offer" data-id="${esc(r.id)}">Offer a time</button><button type="button" class="btn ghost" data-do="reply" data-id="${esc(r.id)}">Write back</button>` : `<button type="button" class="btn dark" data-do="reply" data-id="${esc(r.id)}">Reply</button>`}</div>` : ''}
    <div class="btns quiet">${open ? `<button type="button" class="link" data-do="notNow" data-id="${esc(r.id)}">Not this time</button>` : ''}${r.reply && !(c && c.status !== 'no') ? `<button type="button" class="link" data-do="inviteKid" data-id="${esc(r.id)}">Invite ${F} to chat</button>` : ''}<button type="button" class="link low" data-do="report" data-kind="request" data-ref="${esc(r.id)}">Report</button></div>
  </article>`;
}
export function chatRow(D, c) {
  const teacher = D.role === 'teacher', mine = D.user.uid, alum = D.role === 'alum', a = alumOf(D, c.alum), who = alum ? c.studentName : c.alumName, F = esc(who.split(' ')[0]);
  const pic = alum ? kidFace(c.studentName) : face(a || {first: c.alumName, last: c.alumName.split(' ')[1]});
  if (teacher) return `<button type="button" class="chat-row" data-chat="${esc(c.id)}">${pic}<span class="cr-main"><b>${esc(c.studentName)} and ${esc(c.alumName)}</b><span class="cr-last">${c.last ? esc((c.lastBy === c.student ? c.studentName : c.alumName).split(' ')[0]) + ': ' + esc(c.last) : c.status === 'asked' ? `Waiting for ${esc((c.by === c.student ? c.alumName : c.studentName).split(' ')[0])} to say yes` : 'No messages yet'}</span></span><span class="cr-end"><time>${esc(said(c.lastAt || c.at))}</time>${c.status === 'stopped' ? '<span>Stopped</span>' : ['left', 'no'].includes(c.status) ? '<span>Ended</span>' : ''}</span></button>`;
  if (c.status === 'asked' && c.by !== mine) return `<div class="chat-inv">${pic}<div><b>${esc(who)} wants to chat</b><span>${alum ? `${cap(YEAR[c.studentGrade])} at North. ` : ''}It opens once you say yes too.</span><div class="btns"><button type="button" class="btn dark" data-do="accept" data-id="${esc(c.id)}">${icon('check')}Yes</button><button type="button" class="btn ghost" data-do="refuse" data-id="${esc(c.id)}">No thanks</button></div></div></div>`;
  if (c.status === 'asked') return `<div class="chat-inv">${pic}<div><b>Waiting for ${F} to say yes</b><span>You asked ${esc(ago(c.at))}.</span><div class="btns"><button type="button" class="btn ghost" data-do="refuse" data-id="${esc(c.id)}">Cancel</button></div></div></div>`;
  return `<button type="button" class="chat-row" data-chat="${esc(c.id)}">${pic}<span class="cr-main"><b>${esc(who)}</b><span class="cr-last">${c.status !== 'open' ? 'This chat has ended' : c.last ? (c.lastBy === mine ? 'You: ' : '') + esc(c.last) : 'Say hi'}</span></span><span class="cr-end"><time>${esc(c.lastAt ? dayGap(c.lastAt) === 0 ? clock(c.lastAt) : said(c.lastAt) : '')}</time>${unread(D, c) ? '<span class="badge-n" aria-label="New">1</span>' : ''}</span></button>`;
}
export const chatList = (D, empty) => { const l = D.chats.filter(c => D.role === 'teacher' || c.status !== 'no').sort((x, y) => forMe(D, y) - forMe(D, x) || (y.lastAt || y.at) - (x.lastAt || x.at)); return l.length ? l.map(c => chatRow(D, c)).join('') : empty; };

/* one question on the board, for everyone */
function question(D, q) {
  const list = D.answers.filter(a => a.q === q.id && !a.hidden).sort((x, y) => x.at - y.at), did = D.same.some(s => s.q === q.id), mine = D.askers.some(a => a.id === q.id && a.uid === D.user.uid), teacher = D.role === 'teacher';
  const who = teacher ? D.askers.find(a => a.id === q.id)?.name : mine ? 'You' : '';
  return `<article class="qcard">
    <p class="q-meta">${who ? esc(who) : `A ${YEAR[q.grade]}`} asked ${ago(q.at)} about ${esc(q.topic.toLowerCase())}</p>
    <h2 class="q-text">${esc(q.text)}</h2>
    ${q.state === 'waiting' ? '<p class="wait">A teacher is checking this one. Then it goes on the board.</p>' : q.state === 'no' ? '<p class="wait">A teacher left this one off the board. Ask them if you want to know why.</p>' : `<div class="q-acts">${D.role === 'student' && !mine ? `<button type="button" class="chip" data-do="same" data-id="${esc(q.id)}" aria-pressed="${did}"${did ? ' disabled' : ''}>${icon('up')}Same question<b>${q.same}</b></button>` : q.same ? `<span>${count(q.same, 'Tiger')} asked the same</span>` : ''}<span>${list.length ? count(list.length, 'answer') : 'No answers yet'}</span></div>`}
    ${list.map(x => { const a = alumOf(D, x.by); return `<div class="ans">${face(a || {first: x.name, last: x.name.split(' ')[1]})}<div><button type="button" class="ans-who" ${a ? `data-alum="${esc(a.id)}"` : 'disabled'}>${esc(x.name)} ${yr(x.cls)}</button>${a ? `<span class="ans-now">${esc(a.now)}</span>` : ''}<p>${esc(x.text)}</p>${teacher ? `<button type="button" class="link low" data-do="hideAnswer" data-id="${esc(x.id)}">Remove</button>` : x.by !== D.user.uid ? `<button type="button" class="link low" data-do="report" data-kind="answer" data-ref="${esc(x.id)}">Report</button>` : ''}</div></div>`; }).join('')}
    ${D.role === 'alum' && q.state === 'ok' && !list.some(x => x.by === D.user.uid) ? `<div class="btns"><button type="button" class="btn dark" data-do="answer" data-id="${esc(q.id)}">Answer</button></div>` : ''}
  </article>`;
}
const board = (D, ui) => {
  const l = D.questions.filter(q => q.state === 'ok'), s = ui.qs || 'top';
  const list = [...(s === 'open' ? l.filter(q => !D.answers.some(a => a.q === q.id && !a.hidden)) : l)].sort((x, y) => s === 'top' ? y.same - x.same || y.at - x.at : y.at - x.at);
  return (D.mine.map(q => question(D, q)).join('') + list.map(q => question(D, q)).join('')) || '<p class="wait">Every question has an answer right now.</p>';
};
export function oppCard(D, o) {
  const a = alumOf(D, o.by), done = D.requests.find(r => r.opp === o.id && r.status !== 'canceled'), mine = o.by === D.user.uid;
  return `<article class="opp"><div class="opp-top"><span class="okind">${esc(OTYPE[o.type])}, ${esc(o.pay.toLowerCase())}${mine ? {waiting: '. A teacher is checking it', no: '. Not posted', closed: '. Closed'}[o.state] || '. Live' : done ? '. Applied' : ''}</span></div><h3>${esc(o.title)}</h3><p class="org">${esc(o.org)}</p><p class="ometa">${esc(o.when)}. ${esc(o.grades)}.</p>
    <div class="ofoot">${mine ? '<span></span>' : `<button type="button" class="oby" ${a ? `data-alum="${esc(a.id)}"` : 'disabled'}>${face(a || {first: o.byName}, 'sm')}<span>${esc(o.byName)}</span></button>`}<button type="button" class="btn ${mine ? 'ghost' : 'dark'}" data-do="opp" data-id="${esc(o.id)}">${mine || done ? 'View' : 'Apply'}</button></div></article>`;
}
export function eventCard(D, e) {
  const d = new Date(e.when), on = D.going.some(g => g.event === e.id), sp = e.speakers.map(id => alumOf(D, id)).filter(Boolean);
  return `<button type="button" class="ev" data-do="event" data-id="${esc(e.id)}"><span class="ev-date" aria-hidden="true"><span>${d.toLocaleDateString('en-US', {month: 'short'})}</span><b>${d.getDate()}</b></span><span class="ev-t"><b>${esc(e.title)}</b><span>${esc(soon(e.when))}, ${esc(clock(e.when))}</span><span>${esc(e.place)}</span></span><span class="ev-sp"><span class="faces" aria-hidden="true">${sp.slice(0, 4).map(a => face(a, 'xs')).join('')}</span><span>${on ? "You're going" : sp.length ? count(sp.length, 'alum', 'alumni') + ' speaking' : ''}</span></span></button>`;
}
export const coming = D => D.events.filter(e => e.when > Date.now() - DAY / 4).sort((a, b) => a.when - b.when);
const sec = (id, title, sub, btn = '') => `<section class="block" id="b-${id}"><div class="sec-row"><h2>${title}</h2>${btn}</div>${sub ? `<p class="sec-sub">${sub}</p>` : ''}<div id="${id}"></div></section>`;
const set = (what, title, small = '', val = '', attrs = '') => `<button class="set" type="button" data-do="${what}" ${attrs}><span><b>${title}</b>${small ? `<small>${small}</small>` : ''}</span>${val ? `<span class="val">${val}</span>` : icon('next')}</button>`;
const flip = (id, title, small, on) => `<label class="switch"><span><b>${title}</b><small>${small}</small></span><input type="checkbox" role="switch" data-flip="${id}"${on ? ' checked' : ''}><i></i></label>`;
export const places = D => { const out = []; for (const a of D.alumni) if (a.live) a.path.forEach((p, i) => { const n = /apprenticeship/i.test(p.where) ? 'Union apprenticeship' : p.where; if (i && window.FeltWall.names.includes(n) && !out.includes(n)) out.push(n); if (/ROTC/.test(p.what) && !out.includes('Army ROTC')) out.push('Army ROTC'); }); return out; };

/* ---------- tabs ---------- */
export const NAV = {
  student: [['home', 'home', 'Home'], ['alumni', 'search', 'Alumni'], ['board', 'qa', 'Q&amp;A'], ['inbox', 'inbox', 'Inbox'], ['you', 'user', 'You']],
  alum: [['asks', 'inbox', 'Requests'], ['chats', 'chat2', 'Chats'], ['board', 'qa', 'Q&amp;A'], ['posts', 'brief', 'Posts'], ['you', 'user', 'You']],
  teacher: [['waiting', 'clock', 'Waiting'], ['requests', 'inbox', 'Requests'], ['chats', 'chat2', 'Chats'], ['people', 'group', 'People'], ['safety', 'shield', 'Safety']]
};
/* a dot on a tab means something is waiting there */
export const dots = (D, seen) => D.role === 'teacher' ? {waiting: waiting(D) > 0} : D.role === 'alum' ? {asks: D.requests.some(r => ['sent', 'seen'].includes(r.status)), chats: D.chats.some(c => unread(D, c) || forMe(D, c))} : {inbox: D.chats.some(c => unread(D, c) || forMe(D, c)) || D.requests.some(r => (r.replyAt || 0) > seen)};

const BOARD = {
  shell: D => `<div class="wrap narrow"><div class="qa-top"><div><h1>Q&amp;A</h1><p class="lede">${D.role === 'alum' ? 'One answer here helps every Tiger who reads it.' : 'Ask once, and every Tiger can read the answer.'}</p></div>${D.role === 'student' ? '<button class="btn dark" type="button" data-do="post">Ask everyone</button>' : ''}</div><div id="q-seg"></div><div class="qlist" id="q-list"></div></div>`,
  parts: (D, ui) => ({'q-seg': seg('data-qs', [['top', 'Popular'], ['new', 'Newest'], ['open', 'Unanswered']], ui.qs || 'top'), 'q-list': board(D, ui)})
};
export const VIEWS = {
  student: {
    home: {
      shell: () => `<div class="home-head"><div class="wall" id="home-wall"></div><div class="hh"><div class="hh-copy"><h1 id="hi"></h1><button class="fakesearch" type="button" data-do="find">${icon('search')}<span>Who do you want to ask?</span></button><div class="hscroll" role="group" aria-label="Popular questions">${TOPICS.map(([l, q]) => `<button type="button" class="chip" data-q="${esc(q)}">${esc(l)}</button>`).join('')}</div></div><div class="hh-region" id="home-region"></div><p class="hh-cap" id="hh-cap"></p></div></div>
        <div class="wrap">${sec('h-rail', '<span id="h-rail-t"></span>', '<span id="h-rail-s"></span>', '<button class="link" type="button" data-go="alumni">See all</button>')}${sec('h-evs', 'Coming up', 'Alumni coming back to talk.')}${sec('h-opps', 'Opportunities', 'Internships, shadow days and summer jobs posted by alumni.')}${sec('h-new', 'In college now', 'They applied a year or two ago and remember all of it.')}</div>`,
      parts: D => {
        /* only people who really share a sport or club go under "Did what you do" */
        const all = D.alumni, mates = all.filter(a => shared(D, a).length), alike = mates.length > 2, same = ranked(D, alike ? mates : all).slice(0, 8), n = places(D).length;
        return {hi: 'Hey ' + esc(D.acct.first), 'hh-cap': all.length ? `${count(all.length, 'Tiger')} in ${count(n, 'place')} so far` : 'The first alumni are on their way',
          'h-rail-t': alike ? 'Did what you do' : 'Start with anyone',
          'h-rail-s': alike ? 'They played your sports and were in your clubs.' : D.acct.clubs?.length ? 'Only a few alumni from your clubs so far, so they come first.' : `Tell us your sports and clubs, and we'll put people like you first. <button class="link" type="button" data-do="interests">Pick them</button>`,
          'h-rail': all.length ? `<div class="rail" tabindex="0" role="group" aria-label="Alumni">${same.map(a => card(D, a)).join('')}</div>` : '<p class="wait">Nobody here yet. A teacher is checking the first pages.</p>',
          'h-evs': `<div class="evs">${coming(D).slice(0, 3).map(e => eventCard(D, e)).join('')}</div>`, '#b-h-evs': coming(D).length > 0,
          'h-opps': `<div class="opps-home">${[...D.opps].sort((a, b) => b.at - a.at).slice(0, 6).map(o => oppCard(D, o)).join('')}</div>`, '#b-h-opps': D.site.calls && D.opps.length > 0,
          'h-new': `<div class="list">${ranked(D, all.filter(a => a.status === 'college')).slice(0, 6).map(a => row(D, a)).join('')}</div>`, '#b-h-new': all.some(a => a.status === 'college')};
      }
    },
    alumni: {
      shell: () => `<div class="wrap"><h1>Alumni</h1><div class="searchbar" role="search"><label class="sb">${icon('search')}<span class="sr">Search alumni</span><input id="q" type="search" placeholder="Try nursing, Northeastern, DECA" autocomplete="off" enterkeyhint="search"><button class="icon-btn" type="button" data-do="unfind" aria-label="Clear search" id="q-x" hidden>${icon('close')}</button></label></div><div class="hscroll" role="group" aria-label="Field" id="a-fields"></div><div class="res-head"><p id="a-n" aria-live="polite"></p></div><div class="results" id="a-list"></div><div id="a-none"></div></div>`,
      parts: (D, ui) => {
        const l = ranked(D, find(D.alumni.filter(a => !ui.field || a.field === ui.field), ui.q || ''));
        return {'a-fields': [['', 'All'], ...FIELDS].map(([v, t]) => chip('data-field', v, t, (ui.field || '') === v, false)).join(''), 'a-n': l.length ? count(l.length, 'alum', 'alumni') : '', 'a-list': l.map(a => row(D, a)).join(''), 'a-none': l.length ? '' : D.alumni.length ? none('No match yet', 'Try a broader search, or ask on the Q&A board. Someone may know someone.', '<button class="btn dark" type="button" data-do="unfind">Show everyone</button>') : none('Nobody here yet', 'A teacher is checking the first pages. New alumni show up here on their own.')};
      }
    },
    board: BOARD,
    inbox: {
      shell: () => `<div class="wrap narrow"><h1>Inbox</h1>${sec('i-chats', 'Chats', 'A chat opens when you both say yes.')}${sec('i-reqs', 'Requests', '')}</div>`,
      parts: D => { const l = [...D.requests].sort((a, b) => Math.max(b.at, b.replyAt || 0) - Math.max(a.at, a.replyAt || 0)); return {'i-chats': `<div class="chat-list">${chatList(D, `<div class="chat-empty"><p><b>No chats yet</b><span>Ask an alum to chat from their page. It opens once you both say yes.</span></p></div>`)}</div>`, 'i-reqs': `<div class="req-list">${l.length ? l.map(r => myRequest(D, r)).join('') : '<p class="wait">Nothing sent yet. Find someone and ask away.</p>'}</div>`}; }
    },
    you: {
      shell: () => `<div class="wrap narrow"><div class="me" id="y-me"></div>${sec('y-set', 'Profile', '')}${sec('y-help', 'Help', '')}${sec('y-acct', 'Account', '')}</div>`,
      parts: D => { const p = D.acct; return {'y-me': `${face(p, 'lg')}<div><h1 style="--n:${longest(p.first + ' ' + p.last)}">${esc(p.first)} ${esc(p.last)}</h1><p class="lede">${p.grade}th grade. Alumni see "${esc(p.first)} ${esc((p.last || '')[0] || '')}."</p></div>`,
        'y-set': `<div class="group">${set('interests', 'Interests', esc([...p.clubs, ...(p.fields || []).map(f => FIELD[f])].join(', ')) || 'None yet')}${p.grade === 12 ? set('graduate', 'Graduation', 'Turn this into an alum page when you leave') : ''}</div>`,
        'y-help': `<div class="group">${set('teachersSee', 'What teachers see', 'Every request, chat and question')}${set('report', 'Tell a teacher', 'If anything feels off', '', 'data-kind="other"')}</div>`,
        'y-acct': `<div class="group">${set('signOut', 'Sign out', esc(D.user.email))}${set('leave', 'Delete my account', 'Erases your profile and everything you sent')}</div>`}; }
    }
  },
  alum: {
    asks: {
      shell: () => `<div class="wrap narrow"><div><h1>Requests</h1><p class="lede" id="r-n"></p></div><div id="r-break"></div><div class="req-list" id="r-list"></div><section class="block" id="b-r-done"><h2>Done</h2><div class="req-list" id="r-done"></div></section></div>`,
      parts: D => { const s = (a, b) => b.at - a.at, open = D.requests.filter(r => ['sent', 'seen', 'time', 'booked'].includes(r.status)).sort((a, b) => (STEP[a.status] || 0) - (STEP[b.status] || 0) || s(a, b)), done = D.requests.filter(r => ['replied', 'no'].includes(r.status)).sort(s), m = new Date().getUTCFullYear() + '-' + (new Date().getUTCMonth() + 1), n = D.load?.month === m ? D.load.n : 0, p = D.page;
        return {'r-n': p.cap === 999 ? `${n ? count(n, 'request') : 'No requests'} so far this month.` : `${n} of the ${p.cap} you said yes to this month.`, 'r-break': p.state === 'paused' ? '<div class="reply"><p class="reply-who">You\'re taking a break</p><p>Students can see your page, but they can\'t send you anything new.</p><div class="btns"><button type="button" class="btn dark" data-do="unbreak">I\'m back</button></div></div>' : '', 'r-list': open.length ? open.map(r => theirRequest(D, r)).join('') : '<p class="wait">Nothing waiting for you. When a student writes, it shows up here.</p>', 'r-done': done.map(r => theirRequest(D, r)).join(''), '#b-r-done': done.length > 0}; }
    },
    chats: {
      shell: () => '<div class="wrap narrow"><div><h1>Chats</h1><p class="lede">Only after you both say yes.</p></div><div class="chat-list" id="c-list"></div></div>',
      parts: D => ({'c-list': chatList(D, '<p class="wait">No chats yet. After you reply to a student, you can invite them to chat.</p>')})
    },
    board: BOARD,
    posts: {
      shell: () => `<div class="wrap narrow"><div class="qa-top"><div><h1>Posts</h1><p class="lede">Internships, shadow days, summer jobs. A teacher checks each one first.</p></div><button class="btn dark" type="button" id="o-new" data-do="postOpp">${icon('plus')}New post</button></div><div id="o-off"></div><div id="o-list"></div></div>`,
      parts: D => ({'#o-new': D.site.calls, 'o-off': D.site.calls ? '' : '<p class="wait">Posting is off right now. Teachers are keeping Northbound to questions and chats.</p>', 'o-list': !D.site.calls && !D.opps.length ? '' : D.opps.length ? `<div class="opps">${[...D.opps].sort((a, b) => b.at - a.at).map(o => oppCard(D, o)).join('')}</div>` : '<p class="wait">Nothing posted yet. Even one morning at your work can help someone decide.</p>'})
    },
    you: {
      shell: () => `<div class="wrap narrow"><div class="me" id="y-me"></div><div id="y-why"></div>${sec('y-set', 'Your page', '')}${sec('y-help', 'Help', '')}${sec('y-acct', 'Account', '')}</div>`,
      parts: D => { const p = D.page; return {'y-me': `${face(p, 'lg')}<div><h1 style="--n:${longest(p.first + ' ' + p.last)}">${esc(p.first)} ${esc(p.last)}</h1><p class="lede">${esc(p.now)}.${p.thanks ? ` ${count(p.thanks, 'thank-you').replace(' ', '&nbsp;')}.` : ''}</p></div>`, 'y-why': D.edit ? '<div class="reply"><p class="reply-who">A teacher is checking your changes</p><p>Students see your old page until then.</p><div class="btns"><button type="button" class="btn ghost" data-do="dropEdit">Undo changes</button></div></div>' : D.acct?.why ? `<div class="reply"><p class="reply-who">A teacher left a note about your page</p><p>${esc(D.acct.why)}</p></div>` : '',
        'y-set': `<div class="group">${flip('break', 'Take a break', "Students can't send you anything new", p.state === 'paused')}${set('seeMe', 'See your page', 'The way students see it')}${set('editPage', 'Change your page', 'A teacher checks the new version')}${set('openTo', 'What you\'re open to', esc(cap(and(kindsOn(D.site).filter(o => p.open.includes(o)).map(o => OPEN[o].join.toLowerCase())))) || 'Nothing right now')}${set('openTo', 'Monthly requests', '', esc(CAPS.find(c => c[0] === p.cap)?.[1]))}${set('mailMe', 'Email me', '', esc(NOTIFY.find(n => n[0] === D.acct.notify)?.[1] || ''))}</div>`,
        'y-help': `<div class="group">${set('teachersSee', 'What teachers see', 'Every request, chat and answer')}${set('report', 'Tell a teacher', 'If anything feels off', '', 'data-kind="other"')}</div>`,
        'y-acct': `<div class="group">${set('signOut', 'Sign out', esc(D.user.email))}${set('leave', 'Delete my account', 'Takes your page down and erases it')}</div>`}; }
    }
  },
  teacher: {
    waiting: {
      shell: () => '<div class="wrap"><h1>Waiting for you</h1><p class="lede">Nothing here reaches a student until you say yes.</p><div class="stats" id="w-stats"></div><div id="w-list" class="w-list"></div></div>',
      parts: D => {
        const q = queue(D), live = D.alumni.filter(a => a.live).length, sent = D.requests.filter(r => !['canceled', 'closed'].includes(r.status)), did = sent.filter(r => ['replied', 'booked', 'time'].includes(r.status)).length, n = waiting(D);
        const u = id => D.users.find(x => x.id === id), block = (title, sub, l) => l.length ? `<section class="block"><h2>${title}</h2><p class="sec-sub">${sub}</p><div class="pend">${l.join('')}</div></section>` : '';
        const card = (pic, b, line, small, btns) => `<article class="pcard">${pic}<div><b>${b}</b><span>${line}</span>${small ? `<small>${small}</small>` : ''}</div><div class="btns">${btns}</div></article>`, ok = (what, id, t = 'Approve') => `<button type="button" class="btn dark" data-do="${what}" data-id="${esc(id)}">${icon('check')}${t}</button>`, more = (what, id, t = 'Look') => `<button type="button" class="btn ghost" data-do="${what}" data-id="${esc(id)}">${t}</button>`;
        const heard = f => f.why.startsWith(NOTICED), FLAG = {chat: 'a chat', request: 'a request', question: 'a question', answer: 'an answer', page: "an alum's page", other: 'something'};
        return {'w-stats': [[live, live === 1 ? 'Alum' : 'Alumni'], [n, 'Waiting', n], [sent.length, 'Requests'], [(sent.length ? Math.round(did / sent.length * 100) : 0) + '%', 'Answered']].map(([v, l, hot]) => `<div class="stat${hot ? ' hot' : ''}"><b>${v}</b><span>${l}</span></div>`).join(''),
          'w-list': block('Check on a student', 'Northbound noticed words that sound serious. Nobody reported it.', q.flags.filter(heard).map(f => card(kidFace(f.byName), `Check on ${esc(f.byName)} today`, `They wrote: "${esc(f.why.slice(NOTICED.length))}"`, `${cap(ago(f.at))}${f.ref === 'board' ? ', for the Q&amp;A board. It was held back' : ''}`, (f.kind === 'other' ? '' : more('seeFlag', f.id)) + ok('flagDone', f.id, 'Done')))) +
            block('Reports', 'Someone asked a teacher to look.', q.flags.filter(f => !heard(f)).map(f => card(`<span class="av no" aria-hidden="true">${icon('flag')}</span>`, `${esc(f.byName)} reported ${FLAG[f.kind] || 'something'}`, esc(f.why), cap(ago(f.at)), (f.kind === 'other' ? '' : more('seeFlag', f.id)) + ok('flagDone', f.id, 'Done')))) +
            block('Calls to set up', 'Make a Google Meet link and paste it in.', q.calls.map(r => card(face(alumOf(D, r.to) || {first: r.toName}), `${esc(r.fromName)} and ${esc(r.toName)}`, esc(callTime(r.callAt)), esc(r.topic), `<button type="button" class="btn dark" data-do="book" data-id="${esc(r.id)}">Add link</button>`))) +
            block('New alumni', 'Check that they really went to North.', q.pages.map(a => card(face(a), `${esc(a.first)} ${esc(a.last)} ${yr(a.cls)}`, esc(a.now), esc([u(a.id)?.email, u(a.id)?.proof && 'Remembered by ' + u(a.id).proof].filter(Boolean).join('. ')), more('checkPage', a.id) + ok('okPage', a.id)))) +
            block('Changed pages', 'Students see the old version until you say yes.', q.edits.map(e => card(face(e), `${esc(e.first)} ${esc(e.last)}`, esc(e.now), cap(ago(e.at)), more('checkEdit', e.id) + ok('okEdit', e.id)))) +
            block('Questions', 'Only teachers can see who asked.', q.questions.map(x => { const a = D.askers.find(y => y.id === x.id); return card(kidFace(a?.name || '? ?'), esc(a?.name || 'A student'), esc(x.text), esc(x.topic), `<button type="button" class="btn ghost" data-do="noQuestion" data-id="${esc(x.id)}">Leave off</button>` + ok('okQuestion', x.id, 'Post it')); })) +
            block('Opportunities', 'Posted by alumni.', q.opps.map(o => card(face(alumOf(D, o.by) || {first: o.byName}), esc(o.title), `${esc(o.org)}. Posted by ${esc(o.byName)}.`, `${esc(OTYPE[o.type])}, ${esc(o.pay.toLowerCase())}, ${esc(lower(o.grades))}`, more('checkOpp', o.id) + ok('okOpp', o.id)))) +
            block('Deleted accounts', 'They closed their account. This erases what they wrote.', q.leaving.map(l => card(`<span class="av no" aria-hidden="true">${icon('out')}</span>`, esc(l.name || l.email), `Left ${ago(l.at)}`, esc(l.email), `<button type="button" class="btn dark" data-do="erase" data-id="${esc(l.id)}">Erase</button>`))) || '<p class="wait">All caught up. New sign-ups, posts and questions show up here on their own.</p>'};
      }
    },
    requests: {
      shell: () => '<div class="wrap narrow"><div><h1>Requests</h1><p class="lede">Tap one to read it.</p></div><div id="t-seg"></div><div id="t-list"></div></div>',
      parts: (D, ui) => { const s = ui.rs || 'all', open = r => ['sent', 'seen', 'time'].includes(r.status), l = [...D.requests].sort((a, b) => b.at - a.at), show = l.filter(r => s === 'all' || (s === 'open') === open(r));
        return {'t-seg': seg('data-rs', [['all', 'All', l.length], ['open', 'Open', l.filter(open).length], ['done', 'Done', l.filter(r => !open(r)).length]], s), 't-list': show.length ? show.map(r => { const days = Math.floor((Date.now() - r.at) / DAY), late = ['sent', 'seen'].includes(r.status) && days >= 7; return `<button type="button" class="cl-row" data-do="seeRequest" data-id="${esc(r.id)}"><span><b>${esc(r.fromName)} to ${esc(r.toName)}</b><small>${esc(kindOf(r))}${r.topic ? ', ' + esc(lower(r.topic)) : ''}. ${late ? `<span class="late">No reply in ${days} days</span>` : SAYS[r.status] + ' ' + ago(r.replyAt || r.at)}</small></span>${icon('next')}</button>`; }).join('') : '<p class="wait">Nothing here.</p>'}; }
    },
    chats: {
      shell: () => '<div class="wrap narrow"><div><h1>Chats</h1><p class="lede">You can read every message, and stop any chat.</p></div><div class="chat-list" id="c-list"></div></div>',
      parts: D => ({'c-list': chatList(D, '<p class="wait">No chats yet.</p>')})
    },
    people: {
      shell: () => `<div class="wrap"><h1>People</h1><div id="p-seg"></div><div class="searchbar" role="search"><label class="sb">${icon('search')}<span class="sr">Search people</span><input id="pq" type="search" placeholder="Search by name or email" autocomplete="off"></label></div><div id="p-list"></div></div>`,
      parts: (D, ui) => { const s = ui.ps || 'student', q = norm(ui.pq || ''), l = D.users.filter(u => norm(`${u.first} ${u.last} ${u.email}`).includes(q)).sort((a, b) => a.first.localeCompare(b.first)), of = r => l.filter(u => u.role === r);
        return {'p-seg': seg('data-ps', [['student', 'Students', of('student').length], ['alum', 'Alumni', of('alum').length], ['teacher', 'Teachers', D.teachers.length]], s),
          'p-list': s === 'teacher' ? `<div class="list">${D.teachers.map(t => `<div class="row">${face({first: t.name || t.id, last: ''})}<span class="row-main"><span class="row-name">${esc(t.name || t.id)}</span><span class="row-meta">${esc(t.id)}</span></span>${t.id === D.user.email ? '<span class="muted">You</span>' : `<button type="button" class="link" data-do="dropTeacher" data-id="${esc(t.id)}">Remove</button>`}</div>`).join('')}</div><div class="btns" style="margin-top:18px"><button type="button" class="btn dark" data-do="addTeacher">${icon('plus')}Add a teacher</button></div>` : of(s).length ? `<div class="list">${of(s).map(u => { const a = alumOf(D, u.id); return `<button type="button" class="row" data-do="person" data-id="${esc(u.id)}">${face(a || u)}<span class="row-main"><span class="row-name">${esc(u.first)} ${esc(u.last)}${a ? ' ' + yr(a.cls) : ''}</span><span class="row-now">${u.role === 'student' ? `${u.grade}th grade` : esc(a?.now || '')}</span><span class="row-meta">${u.off ? '<span class="late">Paused</span>' : a && a.state !== 'ok' ? {waiting: 'Waiting for a teacher', no: 'Not approved', paused: 'Taking a break'}[a.state] : esc(u.email)}</span></span></button>`; }).join('')}</div>` : '<p class="wait">Nobody here yet.</p>'}; }
    },
    safety: {
      shell: () => `<div class="wrap narrow"><h1>Safety</h1>${sec('s-set', 'Settings', '')}${sec('s-evs', 'Events', '', `<button class="link" type="button" data-do="addEvent">Add one</button>`)}${sec('s-rec', 'Records', '')}${sec('s-acct', 'Account', '')}</div>`,
      parts: D => ({'s-set': `<div class="group">${flip('chats', 'Allow chats', 'Both sides still have to say yes. Turning this off freezes every chat.', D.site.chats)}${flip('calls', 'Allow calls and visits', 'Shadow days and opportunities too. While this is off, students and alumni can only write.', D.site.calls)}${flip('checkQuestions', 'Check questions first', 'New questions wait for you before they go on the board.', D.site.checkQuestions)}${flip('signups', 'New alumni can sign up', 'Every page still waits for you.', D.site.signups)}</div>`,
        's-evs': coming(D).length ? `<div class="group">${coming(D).map(e => set('dropEvent', esc(e.title), `${esc(soon(e.when))}, ${esc(clock(e.when))}`, 'Remove', `data-id="${esc(e.id)}"`)).join('')}</div>` : '<p class="wait">Nothing coming up.</p>',
        's-rec': `<div class="group">${set('records', 'Download everything', 'Every request, reply and message, as a spreadsheet')}</div>`, 's-acct': `<div class="group">${set('signOut', 'Sign out', esc(D.user.email))}</div>`})
    }
  }
};

/* ---------- an alum's page, full size ---------- */
export function profile(D, a, still) {
  const F = esc(a.first), s = shared(D, a), me = D.role === 'student', live = me && D.chats.find(c => c.alum === a.id && chatLive(c)), names = a.path.map(p => /apprenticeship/i.test(p.where) ? 'Union apprenticeship' : p.where), away = a.state === 'paused';
  const chatBtn = !me || !a.open.includes('chat') && !live || !D.site.chats ? '' : live ? live.status === 'open' ? `<button type="button" class="btn ghost big" data-chat="${esc(live.id)}">${icon('chat2')}Open chat</button>` : forMe(D, live) ? `<button type="button" class="btn ghost big" data-do="accept" data-id="${esc(live.id)}">${icon('check')}Say yes to chat</button>` : '<button type="button" class="btn ghost big" disabled>Asked to chat</button>' : away ? '' : `<button type="button" class="btn ghost big" data-do="invite" data-id="${esc(a.id)}">${icon('chat2')}Ask to chat</button>`;
  const kinds = kindsOn(D.site).filter(o => a.open.includes(o));
  const ask = me && !away && kinds.some(o => o !== 'chat') ? `<button type="button" class="btn dark big" data-do="ask" data-id="${esc(a.id)}">Ask ${F}</button>` : '';
  const sim = me ? D.alumni.filter(x => x.id !== a.id).map(x => [x, (x.field === a.field ? 2 : 0) + x.clubs.filter(c => a.clubs.includes(c)).length]).filter(z => z[1]).sort((m, n) => n[1] - m[1] || n[0].cls - m[0].cls).slice(0, 4).map(z => z[0]) : [];
  return `<div class="pbar"><button type="button" class="icon-btn" data-back aria-label="Back">${icon('back')}</button><span class="pbar-title">${F} ${esc(a.last)}</span></div>
  <header class="p-hero"><div class="wall" data-wall></div><div class="p-hero-in"><span data-hero>${face(a, 'hero')}</span><div class="p-id"><h1 tabindex="-1" style="--n:${longest(a.first + ' ' + a.last)}">${F} ${esc(a.last)} ${yr(a.cls)}</h1><p class="p-now">${esc(a.now)}</p>${a.sub ? `<p class="p-sub">${esc(a.sub)}</p>` : ''}</div><div class="p-hang" data-region></div></div></header>
  <div class="wrap"><p class="p-meta"><span>${away ? 'Taking a break right now' : `Usually replies ${esc(a.reply)}`}</span>${a.thanks ? `<span>${count(a.thanks, 'thank-you')}</span>` : ''}</p>
    <div class="p-grid"><div class="p-main">
      ${a.note ? `<section><h2>In ${F}'s words</h2><p class="note">${esc(a.note)}</p></section>` : ''}
      ${a.ask.length ? `<section><h2>Ask about</h2><div class="chips">${a.ask.map(t => ask ? `<button type="button" class="chip" data-do="ask" data-id="${esc(a.id)}" data-topic="${esc(t)}">${esc(t)}</button>` : `<span class="tag">${esc(t)}</span>`).join('')}</div></section>` : ''}
      <section><h2>Path</h2><ol class="path">${a.path.map((p, i) => `<li><img src="${still(names[i])}" alt=""><span><b>${esc(p.where)}</b><span class="what">${esc(p.what)}</span><span class="when">${esc(p.w)}</span></span></li>`).join('')}</ol></section>
      ${a.clubs.length ? `<section><h2>At Newton North</h2><div class="chips">${a.clubs.map(c => `<span class="tag${s.includes(c) ? ' yes' : ''}">${esc(c)}${s.includes(c) ? ', you too' : ''}</span>`).join('')}</div></section>` : ''}
    </div><aside class="p-side"><div class="ask-card"><h2>Open to</h2>${kinds.length ? `<ul class="opento">${kinds.map(o => `<li>${icon(OPEN[o].icon)}<span><b>${OPEN[o].label}</b><small>${OPEN[o].desc}</small></span></li>`).join('')}</ul>` : '<p class="wait">Only calls and visits, and those are off right now.</p>'}${ask}${chatBtn}<p class="fine">${me ? `${F} never sees your email or your full last name.` : 'Students never see your email or phone number.'}</p>${me ? `<button type="button" class="link low" data-do="report" data-kind="page" data-ref="${esc(a.id)}">Report this page</button>` : ''}</div></aside></div>
    ${sim.length ? `<section class="similar"><h2>More like ${F}</h2><div class="list">${sim.map(x => row(D, x)).join('')}</div></section>` : ''}
  </div>${ask || chatBtn ? `<div class="p-cta">${chatBtn}${ask}</div>` : ''}`;
}
export const opener = (me, a, topic) => { const s = me.clubs.find(c => a.clubs.includes(c)); return `Hi ${a.first}, I'm ${me.first}, a ${YEAR[me.grade]} at North. ${s ? TOO[s] + '. ' : ''}${topic ? `I'd like to hear about ${lower(topic)}. ` : ''}`; };
export const clubChips = on => CLUBS.map(c => chip('data-club', c, c, on.includes(c))).join('');
export const fieldChips = on => FIELDS.map(([v, l]) => chip('data-pick', v, l, on.includes(v))).join('');
