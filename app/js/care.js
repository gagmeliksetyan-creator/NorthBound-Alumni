/* When a student writes something that sounds like they could get hurt.
   They see who to call while they're still typing, and teachers get told once they send it. It never decides anything:
   it's a list of phrases, so it will miss some and stop at others that are harmless. firebase/tests/care.test.mjs has examples. */
const HURT = [
  /\b(kill|killing|hurt|hurting|harm|harming|cut|cutting|hang|hanging|starve|starving) my ?self\b(?! (some|a (little|bit)|off|short|out|on|slack))/,
  /\b(kill|killing|kills|harm|harming|harms|cutting|hurting|starving|hanging) (himself|herself|themselves|themself)\b(?! (over|to get|for|with|at|in|some|trying))/,
  /\bsuicid|\bself[ -]?harm/,
  /\bend(ing)? (it all|my (own )?life)\b/, /\btak(e|ing) my own life\b/,
  /\b(want|wants|wanted|wanna|ready|rather|trying|wish i could)( to)? (just )?(die|be dead|disappear forever)\b(?! (than|of|from))/,
  /\bwish i (was|were) (dead|never born)\b|\bwish i('d| had) never been born\b/,
  /\b(don't|dont|do not|didn't|didnt) (really |even )?(want|wanna|wish)( to)? (live|exist|be alive)( anymore| any more| any longer| like this)?(?=$|[.!?,;)]|\n| and | but | because )/,
  /\b(don't|dont|do not) (really |even )?(want to|wanna) (be here|wake up|go on|keep going) ?(anymore|any more|any longer)\b/,
  /\bno (reason|point) (to|in|for) (live|living|being alive)\b/, /\bbetter off (dead|without me)\b/,
  /\b(being|been|was|getting|got|gets) (sexually )?(abused|molested|raped|assaulted)\b/,
  /\b(hits?|hitting|beats?|beating|chokes?|choking|abuses?|abusing|molest(s|ed|ing)?|rap(ed|es)|threaten(s|ed|ing)?) me\b(?! (up|that|with|like|hard|later|how|why)\b)(?! (in|at|by|to) (tennis|chess|soccer|the|a|it|games?|basketball)\b)/,
  /\b(someone|somebody|he|she|they|dad|mom|father|mother|stepdad|stepfather|stepmom|uncle|brother|coach|boyfriend|girlfriend|parents?|ex) (is |are |keeps? |has been |have been )?(hurting|hurts?|touches|touching|touched) me\b/,
  /\b(don't|dont|do not|never) feel safe (at home|at my house|around|with|going home)\b/, /\b(scared|afraid|terrified) (to go home|of going home)\b/
];
export const sounds = t => { t = String(t || '').toLowerCase().replace(/[’‘`´]/g, "'").replace(/\s+/g, ' '); return HURT.some(r => r.test(t)); };

/* how a report starts when the app noticed something and nobody sent it. emails.gs looks for the same words. */
export const NOTICED = 'Northbound noticed this: ';
const TALK = '<p><b>You can talk to someone right now.</b> Call or text 988, day or night. It\'s free, and it doesn\'t have to be an emergency. If you\'re in danger, call 911.</p>';
const CALL = '<div class="btns"><a class="btn dark" href="tel:988">Call 988</a><a class="btn ghost" href="sms:988">Text 988</a></div>';
const box = (t, more = '') => `<div class="care"${more}>${t}</div>`;
/* practice: nobody at school is really there, so it never says a teacher knows */
export const care = practice => ({
  typing: box(`${TALK}<p>${practice ? "This is a practice version, so nobody at school sees what you type here. Tell an adult you trust. Once Northbound is real, teachers get told when you send something like this." : 'If you send this, teachers get told, so someone at school can check on you.'}</p>${CALL}`, ' data-care role="status" hidden'),
  sent: box(`${TALK}<p>${practice ? 'This is a practice version, so nobody at school saw that. Tell an adult you trust.' : 'Teachers got told about this too.'}</p>${CALL}`),
  /* a report from the You tab isn't tied to any one message, so it can't say that teachers see the conversation */
  report: practice ? {
    intro: 'This is a practice version, so nobody at school gets what you write here. Once Northbound is real, teachers see it right away, and the other person never finds out who sent it.',
    done: () => ['That was practice', 'Nobody at school got this. Once Northbound is real, a teacher gets it right away. If something really happened, tell an adult you trust.']
  } : {
    intro: 'Teachers see this right away. The other person never finds out who sent it.',
    done: kind => ['A teacher has it', 'Thanks for speaking up. ' + ({page: 'They know which page you mean.', other: 'If it was about one message or one person, tap Report there too, so they know which.'}[kind] || "They can see the whole conversation, so you don't have to explain more here.")]
  },
  board: practice ? ["That one isn't for the board", 'Once Northbound is real, a teacher gets it instead, so someone at school can check on you.'] : ['A teacher has it', "It didn't go on the board. Someone at school will check on you."],
  alum: name => box(`<p><b>This sounds serious, and you're not the only one who knows.</b> Teachers got told when ${name} sent it. If you think ${name} is in danger right now, call 911. You can also tell them about 988, which they can call or text any time.</p>`)
});
