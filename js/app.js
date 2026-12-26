/* Northbound: the student, alumni and teacher app. Demo data only. */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const EASE = 'cubic-bezier(.2,.75,.2,1)', EXIT = 'cubic-bezier(.4,0,1,1)';
const KEY = 'same-halls-demo-1';
const TABS = ['home', 'explore', 'qa', 'requests', 'you'];
const DAY = 864e5;

const icon = (n, c = '') => {
  const [a, b] = ICONS[n] || [''];
  return `<svg class="ic${c ? ' ' + c : ''}" viewBox="0 0 256 256" aria-hidden="true"><path${b ? ' class="o"' : ''} d="${a}"/>${b ? `<path class="f" d="${b}"/>` : ''}</svg>`;
};

const FIELDS = [
  {id: 'business', label: 'Business', into: 'Business', sub: 'Finance, marketing, consulting and starting your own thing.'},
  {id: 'tech', label: 'Engineering & CS', into: 'Engineering and CS', sub: 'Building things, from code to rockets.'},
  {id: 'health', label: 'Health & medicine', into: 'Health and medicine', sub: 'Nursing, pre-med and research.'},
  {id: 'arts', label: 'Arts & media', into: 'Arts and media', sub: 'Music, film, journalism and portfolios.'},
  {id: 'law', label: 'Law & government', into: 'Law and government', sub: 'Debate kids who turned it into a job.'},
  {id: 'science', label: 'Science', into: 'Science', sub: 'Labs, field work and the environment.'},
  {id: 'edu', label: 'Teaching', into: 'Teaching', sub: 'Alumni who went back into classrooms.'},
  {id: 'trades', label: 'Trades', into: 'The trades', sub: 'Paid training, no college debt.'},
  {id: 'service', label: 'Military', into: 'The military', sub: 'ROTC, academies and serving.'}
];
const FIELD = Object.fromEntries(FIELDS.map(f => [f.id, f]));
const CLUBS = [
  ['Soccer', 'I play soccer too'], ['Basketball', 'I play basketball too'], ['Football', 'I play football too'],
  ['Track & cross country', 'I run track too'], ['Swimming', 'I swim too'], ['Tennis', 'I play tennis too'],
  ['DECA', "I'm in DECA too"], ['Debate', "I'm on the debate team too"], ['Model UN', 'I do Model UN too'],
  ['Robotics', "I'm on the robotics team too"], ['Math team', "I'm on the math team too"], ['Science Olympiad', 'I do Science Olympiad too'],
  ['Theater', 'I do theater too'], ['Band & orchestra', "I'm in band too"], ['Newspaper', 'I write for the school paper too'],
  ['Key Club', "I'm in Key Club too"], ['Student council', "I'm on student council too"]
];
const PHRASE = Object.fromEntries(CLUBS);
const OPEN = {
  q: {label: 'Quick question', short: 'Questions', desc: 'Answers in writing', icon: 'chat', join: 'Quick questions', jdesc: 'Answer in writing, on your own time'},
  call: {label: '15-minute call', short: 'Calls', desc: 'Video or phone, set up by email', icon: 'video', join: '15-minute calls', jdesc: 'Video or phone, when it works for you'},
  club: {label: 'Talk at a club', short: 'Club talks', desc: 'Visits or video-calls a club meeting', icon: 'group', join: 'Talking to a club', jdesc: 'Join a club meeting in person or on video'},
  shadow: {label: 'Shadow day', short: 'Shadow days', desc: 'Spend part of a day at their work', icon: 'brief', join: 'Shadow days', jdesc: 'A student spends part of a day with you'}
};
const STATUS = {college: 'In college', work: 'Working', trade: 'In the trades', service: 'Military', gap: 'Gap year'};
const WHERE = {
  college: ['College', 'e.g. UMass Amherst', 'Major', 'e.g. Nursing'],
  work: ['Where you work', 'e.g. a hospital, a startup, a school', 'Your role', 'e.g. Software engineer'],
  trade: ['Program or company', 'e.g. Union apprenticeship', 'Trade', 'e.g. Electrical'],
  service: ['Branch or program', 'e.g. Army ROTC', 'Role or focus', 'e.g. Officer candidate'],
  gap: ['Where you are', 'e.g. Working in Boston', "What you're doing", 'e.g. Saving up for school']
};
const ERAS = [['any', 'Any year'], ['college', 'In college'], ['mid', '2017 to 2022'], ['early', 'Before 2017']];
const TOPICS = [['College essays', 'essay'], ['Early decision', 'early decision'], ['Community college', 'community college'], ['Engineering', 'engineering'], ['Nursing', 'nursing'], ['Gap year', 'gap year'], ['Paying for college', 'paying'], ['Starting a business', 'business'], ['Apprenticeships', 'apprentice'], ['ROTC', 'rotc'], ['Going out of state', 'out of state'], ['Pre-med', 'pre-med']];
const TIMES = ['Weekday afternoons', 'Weekday evenings', 'Weekends'];
const SUGG = ['College applications', 'Picking a major', 'Paying for college', 'Internships', 'Starting a business', 'Moving away from home', 'Your first job', 'Balancing sports and school', 'Being first in your family'];
const CAPS = [['1', '1 or 2'], ['2', '3 to 5'], ['3', 'No limit']];
const GRADES = {9: 'freshman', 10: 'sophomore', 11: 'junior', 12: 'senior'};
const HS = {
  ios: ['Open this page in Safari.', 'Tap the Share button at the bottom of the screen.', 'Scroll down and tap Add to Home Screen.'],
  android: ['Open this page in Chrome.', 'Tap the three-dot menu in the top corner.', 'Tap Add to home screen, then Add.']
};

const ALUMNI = [
  {id: 'maya-okafor', first: 'Maya', last: 'Okafor', cls: 2023, status: 'college', now: 'Finance at Boston College', sub: 'Senior', field: 'business', clubs: ['Soccer', 'DECA'], ask: ['Applying early decision', 'What finance actually is', 'Landing an internship'], open: ['q', 'call', 'club'], reply: 'within a day', answered: 14, tone: 2,
    note: "I almost backed out of applying early decision the night before. Happy to talk about that, or what finance is like day to day. It's less math than people think.",
    path: [['2019–2023', 'Newton North', 'Varsity soccer captain, DECA'], ['2023–now', 'Boston College', 'Finance major'], ['Summer 2026', 'Internship', 'Asset management firm in Boston']]},
  {id: 'daniel-reyes', first: 'Daniel', last: 'Reyes', cls: 2021, status: 'work', now: 'Design engineer at a battery startup', sub: 'Northeastern, class of 2026', field: 'tech', clubs: ['Robotics', 'Track & cross country'], ask: ['Co-op programs', 'Choosing an engineering major', 'Robotics in college'], open: ['q', 'call', 'shadow'], reply: 'in 1–2 days', answered: 9, tone: 4,
    note: "Three co-ops taught me more than any class did. If you like building things, ask me how Northeastern's co-op cycles work before you apply.",
    path: [['2017–2021', 'Newton North', 'Robotics team lead, track'], ['2021–2026', 'Northeastern University', 'Mechanical engineering, three co-ops'], ['2026–now', 'Battery startup', 'Design engineer']]},
  {id: 'priya-nair', first: 'Priya', last: 'Nair', cls: 2024, status: 'college', now: 'Nursing at UMass Amherst', sub: 'Sophomore', field: 'health', clubs: ['Key Club', 'Band & orchestra'], ask: ['Direct-admit nursing', 'Big state schools', 'Getting clinical hours'], open: ['q', 'call'], reply: 'within a day', answered: 11, tone: 1,
    note: 'Applying direct-admit was the best decision I made. I can walk you through it, and how I picked a big school over a small one.',
    path: [['2020–2024', 'Newton North', 'Key Club, orchestra (violin)'], ['2024–now', 'UMass Amherst', 'Nursing, direct admit']]},
  {id: 'marcus-bell', first: 'Marcus', last: 'Bell', cls: 2019, status: 'work', now: 'Legislative aide at the State House', sub: 'Howard University, class of 2023', field: 'law', clubs: ['Debate', 'Basketball'], ask: ['HBCUs', 'Working in government', 'Thinking about law school'], open: ['q', 'club'], reply: 'in a few days', answered: 6, tone: 5,
    note: "Debate is the reason I do what I do. If you're thinking about law or government, I'll tell you what the job is really like, boring parts included.",
    path: [['2015–2019', 'Newton North', 'Debate captain, JV basketball'], ['2019–2023', 'Howard University', 'Political science'], ['2023–now', 'State House', 'Legislative aide']]},
  {id: 'sofia-martinez', first: 'Sofia', last: 'Martinez', cls: 2025, status: 'college', now: 'Music production at Berklee', sub: 'First year', field: 'arts', clubs: ['Band & orchestra', 'Theater'], ask: ['Auditions and portfolios', 'Music as a career', 'Art school or regular college'], open: ['q', 'call', 'club'], reply: 'within a day', answered: 4, tone: 0,
    note: "I'm one semester in, so I remember the application stress really well. Ask me how to build a portfolio when you don't have fancy gear.",
    path: [['2021–2025', 'Newton North', 'Jazz band, theater pit orchestra'], ['2025–now', 'Berklee College of Music', 'Music production and engineering']]},
  {id: 'ethan-park', first: 'Ethan', last: 'Park', cls: 2016, status: 'work', now: 'Software engineer at a health-tech company', sub: 'MIT, class of 2020', field: 'tech', clubs: ['Math team', 'Tennis'], ask: ['Computer science', 'Coding interviews', 'MIT admissions myths'], open: ['q', 'call', 'club'], reply: 'in 1–2 days', answered: 21, tone: 2,
    note: "You don't need to have coded since you were eight. I barely had. Ask me what actually mattered in my application.",
    path: [['2012–2016', 'Newton North', 'Math team, varsity tennis'], ['2016–2020', 'MIT', 'Computer science'], ['2020–now', 'Health-tech company', 'Software engineer']]},
  {id: 'hannah-goldberg', first: 'Hannah', last: 'Goldberg', cls: 2020, status: 'work', now: 'Research assistant in a Boston lab', sub: 'Tufts, class of 2024', field: 'health', clubs: ['Science Olympiad', 'Track & cross country'], ask: ['Pre-med', 'Getting into a research lab', 'Gap years before med school'], open: ['q', 'call', 'shadow'], reply: 'in 1–2 days', answered: 8, tone: 3,
    note: "I'm taking two years between college and med school, and it's the best call I've made. Ask me how to get into a lab as a high schooler. It's more doable than it sounds.",
    path: [['2016–2020', 'Newton North', 'Science Olympiad, cross country'], ['2020–2024', 'Tufts University', 'Biology'], ['2024–now', 'Research lab in Boston', 'Research assistant, applying to med school']]},
  {id: 'jamal-thompson', first: 'Jamal', last: 'Thompson', cls: 2022, status: 'trade', now: 'Electrical apprentice', sub: 'Union apprenticeship, year 4 of 5', field: 'trades', clubs: ['Football'], ask: ['Apprenticeships', 'Skipping the four-year route', 'Getting paid while you train'], open: ['q', 'call', 'shadow'], reply: 'within a day', answered: 7, tone: 5,
    note: "Everyone told me I had to do four years of college. I didn't. I get paid while I train and I have zero debt. Ask me anything.",
    path: [['2018–2022', 'Newton North', 'Varsity football, engineering tech classes'], ['2022–now', 'Union apprenticeship', 'Electrical, year 4 of 5']]},
  {id: 'emily-chen', first: 'Emily', last: 'Chen', cls: 2018, status: 'work', now: 'Founder of a small skincare brand', sub: 'Babson, class of 2022', field: 'business', clubs: ['DECA', 'Student council'], ask: ['Starting a business', 'DECA competitions', 'Babson'], open: ['q', 'club'], reply: 'in a few days', answered: 12, tone: 1,
    note: "I started selling online junior year, and DECA taught me how to pitch. If you have a business idea, send it. I'll be honest with you.",
    path: [['2014–2018', 'Newton North', 'DECA state finalist, student council'], ['2018–2022', 'Babson College', 'Entrepreneurship'], ['2022–now', 'Skincare brand', 'Founder']]},
  {id: 'lucas-ferreira', first: 'Lucas', last: 'Ferreira', cls: 2023, status: 'college', now: 'International relations at BU, Army ROTC', sub: 'Senior', field: 'service', clubs: ['Football', 'Model UN'], ask: ['ROTC scholarships', 'Service academies or ROTC', 'Balancing ROTC and classes'], open: ['q', 'call', 'club'], reply: 'within a day', answered: 5, tone: 4,
    note: 'ROTC pays for my school and I still get a normal college life. Ask me what 6 a.m. workouts are really like.',
    path: [['2019–2023', 'Newton North', 'Football, Model UN'], ['2023–now', 'Boston University', 'International relations, Army ROTC']]},
  {id: 'grace-oneill', first: 'Grace', last: "O'Neill", cls: 2014, status: 'work', now: 'Producer at a public radio station', sub: 'Boston University, class of 2018', field: 'arts', clubs: ['Newspaper'], ask: ['Journalism', 'Your college essay', 'Jobs in media'], open: ['q', 'club'], reply: 'in a few days', answered: 17, tone: 0,
    note: "I edited the school paper and I still use what I learned there every week. I'm also happy to read a college essay draft.",
    path: [['2010–2014', 'Newton North', 'Editor of the school paper'], ['2014–2018', 'Boston University', 'Journalism'], ['2018–now', 'Public radio', 'Producer']]},
  {id: 'aiden-walsh', first: 'Aiden', last: 'Walsh', cls: 2024, status: 'college', now: 'Business at Bunker Hill Community College', sub: 'Transferring to UMass Boston next fall', field: 'business', clubs: ['Basketball'], ask: ['Community college', 'Transferring', 'Paying for college'], open: ['q', 'call'], reply: 'within a day', answered: 3, tone: 3,
    note: "Starting at community college saved my family a lot of money, and I'm transferring with all my credits. Nobody talks about this route enough.",
    path: [['2020–2024', 'Newton North', 'Basketball, worked weekends'], ['2024–now', 'Bunker Hill Community College', 'Business'], ['Next fall', 'UMass Boston', 'Transferring in']]},
  {id: 'zara-ahmed', first: 'Zara', last: 'Ahmed', cls: 2021, status: 'work', now: 'Analyst at a consulting firm', sub: 'Wellesley, class of 2025', field: 'business', clubs: ['Model UN', 'Debate'], ask: ["Women's colleges", 'What consultants do', 'Majoring in economics'], open: ['q', 'call'], reply: 'in 1–2 days', answered: 10, tone: 4,
    note: "I was sure I didn't want a women's college. Then I visited. Ask me about that, or what consulting is like when you're 22.",
    path: [['2017–2021', 'Newton North', 'Model UN, debate'], ['2021–2025', 'Wellesley College', 'Economics'], ['2025–now', 'Consulting firm in Boston', 'Analyst']]},
  {id: 'noah-kim', first: 'Noah', last: 'Kim', cls: 2025, status: 'college', now: 'Undecided at the University of Michigan', sub: 'First year, leaning engineering', field: 'tech', clubs: ['Basketball', 'Math team'], ask: ['Going out of state', 'Starting college undecided', 'Freshman year'], open: ['q', 'call'], reply: 'within a day', answered: 2, tone: 1,
    note: "I'm a freshman, so all of this is fresh. Going out of state was scary and also the best thing I've done.",
    path: [['2021–2025', 'Newton North', 'Basketball, math team'], ['2025–now', 'University of Michigan', 'Undecided, leaning engineering']]},
  {id: 'olivia-brooks', first: 'Olivia', last: 'Brooks', cls: 2012, status: 'work', now: '7th grade science teacher', sub: 'Northeastern, class of 2017', field: 'edu', clubs: ['Theater'], ask: ['Becoming a teacher', 'Education majors', 'Working with kids'], open: ['q', 'call', 'club'], reply: 'in 1–2 days', answered: 9, tone: 3,
    note: "I teach the kind of kid I was: loud, curious and a little lost. If you're thinking about teaching, ask me anything.",
    path: [['2008–2012', 'Newton North', 'Theater'], ['2012–2017', 'Northeastern University', 'Biology and education'], ['2017–now', 'Middle school in Boston', 'Science teacher']]},
  {id: 'ben-adler', first: 'Ben', last: 'Adler', cls: 2020, status: 'work', now: 'Environmental consultant', sub: 'Bowdoin, class of 2025', field: 'science', clubs: ['Track & cross country'], ask: ['Gap years', 'Small liberal arts colleges', 'Environmental science'], open: ['q', 'call'], reply: 'in a few days', answered: 6, tone: 0,
    note: 'I took a gap year working on a farm in Vermont, and it made college way better. Ask me how I talked my parents into it.',
    path: [['2016–2020', 'Newton North', 'Cross country'], ['2020–2021', 'Gap year', 'Worked on a farm in Vermont'], ['2021–2025', 'Bowdoin College', 'Environmental studies'], ['2025–now', 'Consulting firm', 'Environmental consultant']]},
  {id: 'isabella-rossi', first: 'Isabella', last: 'Rossi', cls: 2022, status: 'work', now: 'Marketing associate in New York', sub: 'NYU, class of 2026', field: 'business', clubs: ['DECA', 'Student council'], ask: ['Going to school in a city', 'Marketing', 'Your first job'], open: ['q', 'call'], reply: 'within a day', answered: 5, tone: 5,
    note: "Six months into my first real job. Ask me what I wish I'd done differently in college. It's a long list.",
    path: [['2018–2022', 'Newton North', 'DECA, student council'], ['2022–2026', 'New York University', 'Marketing'], ['2026–now', 'Brand in New York', 'Marketing associate']]},
  {id: 'tyler-nguyen', first: 'Tyler', last: 'Nguyen', cls: 2023, status: 'college', now: 'Aerospace engineering at Georgia Tech', sub: 'Senior', field: 'tech', clubs: ['Robotics', 'Swimming'], ask: ['Engineering majors', 'Out-of-state public schools', 'Robotics'], open: ['q', 'call', 'club'], reply: 'in 1–2 days', answered: 7, tone: 2,
    note: "Robotics is how I got into aerospace. I'd love to talk to the robotics team about what engineering school is actually like.",
    path: [['2019–2023', 'Newton North', 'Robotics, swim team'], ['2023–now', 'Georgia Tech', 'Aerospace engineering']]},
  {id: 'chloe-dubois', first: 'Chloe', last: 'Dubois', cls: 2017, status: 'work', now: 'Freelance video editor', sub: 'Emerson, class of 2021', field: 'arts', clubs: ['Theater'], ask: ['Film school', 'Freelancing', 'Building a portfolio'], open: ['q', 'club', 'shadow'], reply: 'in a few days', answered: 13, tone: 4,
    note: "I've cut commercials, music videos and one very strange documentary. If you make videos, show me. I'll give you real notes.",
    path: [['2013–2017', 'Newton North', 'Theater tech crew'], ['2017–2021', 'Emerson College', 'Film'], ['2021–now', 'Freelance', 'Video editor']]},
  {id: 'kwame-asante', first: 'Kwame', last: 'Asante', cls: 2015, status: 'work', now: 'Pediatrics resident in Boston', sub: 'UMass Boston, class of 2019', field: 'health', clubs: ['Soccer', 'Science Olympiad'], ask: ['Medical school', 'Pre-med at a state school', 'First in your family to go to college'], open: ['q', 'club'], reply: 'in a few days', answered: 15, tone: 1,
    note: "I was the first in my family to go to college. If that's you too, I really want to hear from you.",
    path: [['2011–2015', 'Newton North', 'Soccer, Science Olympiad'], ['2015–2019', 'UMass Boston', 'Biology'], ['2019–2023', 'Medical school', 'Doctor of medicine'], ['2023–now', "Children's hospital in Boston", 'Pediatrics resident']]}
];


const THX = {'maya-okafor': 31, 'daniel-reyes': 12, 'priya-nair': 18, 'marcus-bell': 9, 'sofia-martinez': 5, 'ethan-park': 40, 'hannah-goldberg': 22, 'jamal-thompson': 14, 'emily-chen': 19, 'lucas-ferreira': 8, 'grace-oneill': 27, 'aiden-walsh': 6, 'zara-ahmed': 13, 'noah-kim': 3, 'olivia-brooks': 15, 'ben-adler': 7, 'isabella-rossi': 9, 'tyler-nguyen': 11, 'chloe-dubois': 16, 'kwame-asante': 24};
ALUMNI.forEach(a => { a.thanks = THX[a.id] || 0; });
const PENDING = [
  {id: 'devon-clarke', first: 'Devon', last: 'Clarke', cls: 2019, status: 'work', now: 'Physical therapist at a sports clinic', sub: 'Northeastern, class of 2024', field: 'health', clubs: ['Basketball', 'Track & cross country'], ask: ['Physical therapy', 'Six-year programs', 'Sports medicine'], open: ['q', 'call', 'shadow'], reply: 'within a day', answered: 0, thanks: 0, tone: 2, email: 'devon.clarke@example.com',
    note: "I got hurt junior year, and my physical therapist is the reason I do this now. Ask me about six-year programs.",
    path: [['2015–2019', 'Newton North', 'Basketball, track'], ['2019–2024', 'Northeastern University', 'Physical therapy, six-year program'], ['2024–now', 'Sports clinic', 'Physical therapist']]},
  {id: 'rachel-kim', first: 'Rachel', last: 'Kim', cls: 2010, status: 'work', now: 'Product manager at a software company', sub: 'Wesleyan, class of 2014', field: 'tech', clubs: ['Math team', 'Debate'], ask: ['What product managers do', 'Switching careers', 'Liberal arts and tech'], open: ['q', 'club'], reply: 'in 1–2 days', answered: 0, thanks: 0, tone: 4, email: 'rachel.kim@example.com',
    note: "I studied history and ended up in tech. If you don't know what you want to do yet, that's normal. Ask me how I figured it out.",
    path: [['2006–2010', 'Newton North', 'Math team, debate'], ['2010–2014', 'Wesleyan University', 'History'], ['2014–now', 'Software company', 'Product manager']]}
];
const QA_TOPICS = ['College applications', 'Classes', 'Clubs and sports', 'College options', 'Internships', 'Jobs and careers', 'Paying for college', 'Other'];
const QA = [
  {id: 'q1', text: 'How many APs should I take junior year?', by: 'Junior', topic: 'Classes', at: -3, same: 23, answers: [
    {by: 'ethan-park', text: "Take the ones you'd actually enjoy and can do well in. Three strong grades beat five stressed ones, and colleges see North's course list, so they know what was offered.", thanks: 12},
    {by: 'priya-nair', text: 'I took three and kept orchestra. Nobody at UMass ever asked how many APs I had. They asked what I did with my time.', thanks: 7}]},
  {id: 'q2', text: "Is it worth applying early decision if I'm not 100% sure about my top school?", by: 'Senior', topic: 'College applications', at: -5, same: 17, answers: [
    {by: 'maya-okafor', text: "Only if you'd be happy going there tomorrow. Early decision is binding, so if you're torn, early action or regular decision lets you compare offers, especially financial aid.", thanks: 15}]},
  {id: 'q3', text: 'Do colleges actually care about DECA?', by: 'Sophomore', topic: 'Clubs and sports', at: -6, same: 11, answers: [
    {by: 'emily-chen', text: 'They care that you did something real with it. Placing at states helped, but my essay about a pitch that flopped mattered more.', thanks: 9},
    {by: 'isabella-rossi', text: 'It came up in two of my internship interviews. Being able to pitch on the spot is rare at 18.', thanks: 4}]},
  {id: 'q4', text: "What's community college actually like?", by: 'Junior', topic: 'College options', at: -8, same: 9, answers: [
    {by: 'aiden-walsh', text: 'Smaller classes than you would think, professors who know your name, and way less debt. Check which credits transfer before you sign up for classes.', thanks: 8}]},
  {id: 'q5', text: 'How do you get a summer internship as a high schooler?', by: 'Junior', topic: 'Internships', at: -10, same: 20, answers: [
    {by: 'hannah-goldberg', text: 'Email professors whose research sounds cool. Keep it to five sentences, say what you read about their work, and ask if they take high school volunteers. I sent twelve emails and got two yeses.', thanks: 18},
    {by: 'daniel-reyes', text: 'Local startups and robotics sponsors are a good bet. Bring something you built to the conversation.', thanks: 5}]},
  {id: 'q6', text: 'How do I ask a teacher for a recommendation letter?', by: 'Junior', topic: 'College applications', at: -1, same: 6, answers: []}
];
QA.forEach(q => { q.at = Date.now() + q.at * DAY; });
const nthDay = (y, m, wd, n) => {
  if (n > 0) { const d = new Date(y, m, 1); d.setDate(1 + ((wd - d.getDay() + 7) % 7) + (n - 1) * 7); return d; }
  const d = new Date(y, m + 1, 0); d.setDate(d.getDate() - ((d.getDay() - wd + 7) % 7)); return d;
};
const atTime = (d, h, mi) => { d.setHours(h, mi, 0, 0); return d.getTime(); };
const T0 = new Date();
const EVENTS = [
  {id: 'e1', title: 'Alumni night', when: atTime(nthDay(T0.getFullYear(), T0.getMonth() + 1, 4, 2), 18, 30), end: '8:00 PM', place: 'Newton North library', speakers: ['maya-okafor', 'daniel-reyes', 'jamal-thompson', 'priya-nair'], going: 64,
    desc: 'Four alumni on what college, work and the trades are really like, then small-group questions. Bring a friend.'},
  {id: 'e2', title: 'Paying for college', when: atTime(nthDay(T0.getFullYear(), T0.getMonth() + 1, 2, -1), 19, 0), end: '8:00 PM', place: 'Online video call', speakers: ['aiden-walsh', 'lucas-ferreira', 'kwame-asante'], going: 38,
    desc: 'Community college, ROTC scholarships and financial aid, from alumni who figured it out themselves.'},
  {id: 'e3', title: 'DECA pitch practice', when: atTime(nthDay(T0.getFullYear(), T0.getMonth() + 2, 3, 1), 15, 15), end: '4:30 PM', place: 'After school, business classroom', speakers: ['emily-chen', 'isabella-rossi', 'maya-okafor'], going: 21,
    desc: 'Run your DECA pitch past alumni who competed and now work in business. Get real feedback before states.'}
];
const TEACH_REQS = [
  {id: 't1', from: 'Ava M., 12th grade', to: 'marcus-bell', type: 'q', topic: 'Thinking about law school', status: 'replied', at: Date.now() - 1 * DAY},
  {id: 't2', from: 'Leo T., 10th grade', to: 'jamal-thompson', type: 'shadow', topic: 'Apprenticeships', status: 'seen', at: Date.now() - 3 * DAY},
  {id: 't3', from: 'Mia R., 11th grade', to: 'zara-ahmed', type: 'call', topic: "Women's colleges", status: 'booked', at: Date.now() - 5 * DAY},
  {id: 't4', from: 'Sam K., 12th grade', to: 'hannah-goldberg', type: 'q', topic: 'Getting into a research lab', status: 'sent', at: Date.now() - 9 * DAY}
];
const NOTIFY = [['each', 'Every request'], ['weekly', 'Once a week']];
const cap = s => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);


OPEN.chat = {label: 'Direct chat', short: 'Chat', desc: 'Opens only if you both say yes', icon: 'chat2', join: 'Direct chat', jdesc: 'Only after you and the student both say yes'};
const CHAT_OK = ['maya-okafor', 'daniel-reyes', 'priya-nair', 'sofia-martinez', 'ethan-park', 'hannah-goldberg', 'jamal-thompson', 'lucas-ferreira', 'aiden-walsh', 'zara-ahmed', 'noah-kim', 'olivia-brooks', 'isabella-rossi', 'tyler-nguyen'];
ALUMNI.forEach(a => { if (CHAT_OK.includes(a.id) && !a.open.includes('chat')) a.open.push('chat'); });
/* so many days ago, at an hour people are awake */
const at = (days, h, m) => { const d = new Date(); d.setDate(d.getDate() - days); return d.setHours(h, m, 0, 0); };
const seedChats = () => [
  {id: 'c1', with: 'ethan-park', status: 'open', at: at(3, 15, 40), unread: 1, msgs: [
    {me: false, text: 'Hey Jordan! Glad you said yes. If you have more CS questions, ask away here.', at: at(3, 15, 48)},
    {me: true, text: 'Thanks! Did you do any coding outside of class in high school?', at: at(2, 17, 12)},
    {me: false, text: 'A little. I built a really bad copy of a phone game junior year. Honestly, that counted more than any class did.', at: at(1, 19, 26)}]},
  {id: 'c2', with: 'priya-nair', status: 'pending-me', at: at(1, 20, 5), unread: 0, msgs: [], note: 'Priya offered to keep talking before your call.', first: 'Yay, glad we can talk here! Before our call, which schools are on your list so far?'}
];
const CHAT_REPLIES = [
  a => "Good question. Short answer: don't overthink it. I'll send you a longer answer tonight.",
  a => `Honestly, I worried about the same thing at North. Want me to send you what I wish I'd known about ${lcTopic(a.ask[0] || 'college')}?`,
  a => "Happy to keep chatting here. If it's easier, we can also do a quick 15-minute call."
];
const MARK = $('.logo .mk').outerHTML;


const COLLEGES = [['Boston College', 'BC'], ['Northeastern University', 'NEU'], ['University of Michigan', 'MICHIGAN'], ['Brown University', 'BROWN'], ['Tufts University', 'TUFTS'], ['MIT', 'MIT'], ['Boston University', 'BU'], ['UMass Amherst', 'UMASS'], ['UMass Boston', 'UMB'], ['Howard University', 'HOWARD'], ['Berklee College of Music', 'BERKLEE'], ['Babson College', 'BABSON'], ['Wellesley College', 'WELLESLEY'], ['Bowdoin College', 'BOWDOIN'], ['New York University', 'NYU'], ['Georgia Tech', 'GA TECH'], ['Emerson College', 'EMERSON'], ['Wesleyan University', 'WESLEYAN'], ['Bunker Hill Community College', 'BHCC'], ['Harvard University', 'HARVARD'], ['Bentley University', 'BENTLEY'], ['Worcester Polytechnic Institute', 'WPI'], ['University of Vermont', 'UVM'], ['Syracuse University', 'SYRACUSE'], ['College of the Holy Cross', 'HOLY CROSS'], ['UMass Lowell', 'UML'], ['Cornell University', 'CORNELL'], ['Duke University', 'DUKE'], ['University of Pennsylvania', 'PENN'], ['Wentworth Institute of Technology', 'WIT']];
const OTYPE = {intern: ['Internship', 'tt-intern'], shadow: ['Shadow day', 'tt-shadow'], job: ['Summer job', 'tt-job'], research: ['Research', 'tt-research'], volunteer: ['Volunteer', 'tt-volunteer']};
const OTYPES = [['all', 'All'], ['intern', 'Internships'], ['shadow', 'Shadow days'], ['job', 'Summer jobs'], ['research', 'Research'], ['volunteer', 'Volunteer']];
const daysOut = n => Date.now() + n * DAY;
const OPPS = [
  {id: 'o1', by: 'daniel-reyes', type: 'intern', title: 'Engineering intern', org: 'Battery startup in Somerville', place: 'Somerville', when: 'Summer 2027', pay: 'Paid', grades: '11th and 12th grade', spots: 2, due: daysOut(75), at: daysOut(-2), applicants: 6,
    desc: "Help test battery prototypes and build simple test rigs next to our engineers. Three days a week for eight weeks. You don't need experience, just curiosity."},
  {id: 'o2', by: 'hannah-goldberg', type: 'research', title: 'Summer lab assistant', org: 'Research lab in Boston', place: 'Boston', when: 'July and August', pay: 'Stipend', grades: '11th and 12th grade', spots: 1, due: daysOut(60), at: daysOut(-4), applicants: 9,
    desc: "Help with experiments, data entry and weekly lab meetings. Great if you're thinking about biology or pre-med."},
  {id: 'o3', by: 'jamal-thompson', type: 'shadow', title: 'Shadow an electrician', org: 'Job sites around Newton', place: 'Newton', when: 'Any school vacation day', pay: 'Unpaid', grades: 'Any grade', spots: 4, due: 0, at: daysOut(-1), applicants: 3,
    desc: "See what an apprentice's day really looks like, from the morning safety talk to wiring a panel. Safety gear provided."},
  {id: 'o4', by: 'emily-chen', type: 'intern', title: 'Marketing intern', org: 'Skincare brand, remote', place: 'Remote', when: 'Spring, 5 to 8 hours a week', pay: 'Paid', grades: '10th to 12th grade', spots: 1, due: daysOut(30), at: daysOut(-3), applicants: 14,
    desc: 'Plan posts, film product videos and learn how a small brand grows. Hours work around school.'},
  {id: 'o5', by: 'olivia-brooks', type: 'job', title: 'Science camp counselor', org: 'Middle school in Boston', place: 'Boston', when: 'Four weeks in July', pay: 'Paid', grades: '10th to 12th grade', spots: 3, due: daysOut(90), at: daysOut(-6), applicants: 5,
    desc: 'Run hands-on experiments with middle schoolers. Messy, loud and really fun.'},
  {id: 'o6', by: 'grace-oneill', type: 'shadow', title: 'Radio newsroom morning', org: 'Public radio station in Boston', place: 'Boston', when: 'A weekday during February break', pay: 'Unpaid', grades: 'Any grade', spots: 2, due: daysOut(45), at: daysOut(-8), applicants: 4,
    desc: 'Sit in on the morning story meeting, help log tape and see how a newscast comes together.'},
  {id: 'o7', by: 'chloe-dubois', type: 'shadow', title: 'Video editing session', org: 'Editing studio in Boston', place: 'Boston', when: 'A Saturday this spring', pay: 'Unpaid', grades: 'Any grade', spots: 2, due: 0, at: daysOut(-10), applicants: 2,
    desc: 'Watch a real edit session, then try cutting a short scene yourself. Bring a laptop if you have one.'}
];
const OPP_PENDING = [
  {id: 'o8', by: 'ethan-park', type: 'volunteer', title: 'Hackathon helper', org: 'Health-tech company in Boston', place: 'Boston', when: 'One Saturday in March', pay: 'Unpaid', grades: 'Any grade', spots: 6, due: 0, at: daysOut(-1), applicants: 0, pending: true,
    desc: 'Help run a one-day student hackathon: set up, test projects and cheer on teams. Lunch provided.'}
];

/* ---------- state ---------- */
const nextCall = () => { const d = new Date(); d.setDate(d.getDate() + 6); d.setHours(16, 30, 0, 0); return d.getTime(); };
const seedReqs = () => [
  {id: 'r1', to: 'ethan-park', type: 'q', topic: 'Computer science', msg: 'Is AP CS A enough to start a CS major, or should I learn more on my own first?', status: 'replied', at: Date.now() - 2 * DAY,
    reply: 'Totally enough. Most intro classes assume you know nothing. What helped me more was building one small thing on my own, even a silly game. Send me what you make!'},
  {id: 'r2', to: 'priya-nair', type: 'call', topic: 'Direct-admit nursing', msg: "Could we talk about direct-admit nursing programs? I'm trying to figure out where to apply.", status: 'booked', at: Date.now() - 4 * DAY, callAt: nextCall()}
];
const fresh = () => ({v: 1, route: 'welcome', signed: false, role: 'student', lastTab: 'home', joinFrom: 'welcome', editing: false, unread: true,
  me: {first: 'Jordan', last: 'Lee', grade: 11, clubs: [], fields: [], setupDone: false},
  f: {q: '', field: 'all', clubs: [], open: [], era: 'any', sort: 'match'},
  reqs: seedReqs(), reqTab: 'open', extra: [], set: {large: false, calm: false}, hs: 'ios',
  posts: [], same: {}, athx: {}, rsvp: [], thx: {}, approved: [], declined: [], flags: {}, tset: {approve: true, nudge: true, chats: true, grad: true}, qaSort: 'top', chats: seedChats(),
  myColleges: ['Boston College', 'Northeastern University', 'University of Michigan', 'Brown University'], exMode: 'people', oppType: 'all', saved: [], applied: {}, oppPosted: [], oppOk: [], oppNo: [],
  join: {step: 0, first: '', last: '', year: '', email: '', status: 'college', field: '', where: '', what: '', clubs: [], tags: [], open: ['q', 'call'], cap: '2', notify: 'each', note: '', done: false, newId: ''}});
let S = fresh();
const hot = window.claude?.hot;
function merge(src) {
  const f = fresh();
  if (!src || typeof src !== 'object' || !src.v) return f;
  const out = {...f, ...src};
  for (const k of ['me', 'f', 'set', 'join', 'tset', 'same', 'athx', 'thx', 'flags', 'applied']) out[k] = {...f[k], ...(src[k] || {})};
  for (const k of ['posts', 'rsvp', 'approved', 'declined', 'chats', 'myColleges', 'saved', 'oppPosted', 'oppOk', 'oppNo']) if (!Array.isArray(out[k])) out[k] = [];
  for (const k of ['clubs', 'fields']) if (!Array.isArray(out.me[k])) out.me[k] = [];
  for (const k of ['clubs', 'open']) if (!Array.isArray(out.f[k])) out.f[k] = [];
  for (const k of ['clubs', 'tags', 'open']) if (!Array.isArray(out.join[k])) out.join[k] = [];
  if (!Array.isArray(out.reqs)) out.reqs = f.reqs;
  if (!Array.isArray(out.extra)) out.extra = [];
  return out;
}
function readLS() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
let saveT = 0;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }, 120);
  try { hot?.snapshot?.(() => JSON.parse(JSON.stringify(S))); } catch (e) {}
}
const calm = () => !!S.set.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- helpers ---------- */
const all = () => [...S.extra, ...PENDING.filter(a => S.approved.includes(a.id)), ...ALUMNI];
const byId = id => all().find(a => a.id === id);
const FACES = new Set([...ALUMNI, ...PENDING].map(a => a.id));
const initials = a => ((a.first || '?')[0] + ((a.last || '')[0] || '')).toUpperCase();
/* alumni have a yearbook portrait. Students and new sign-ups get initials in the same shape. */
const av = (a, size = '') => FACES.has(a.id)
  ? `<span class="av ${size}" aria-hidden="true"><img src="img/people/${a.id}.jpg" alt="" width="360" height="450" decoding="async"></span>`
  : `<span class="av ${size} no" aria-hidden="true"><b>${esc(initials(a))}</b></span>`;
const patch = (c, size = '') => c ? `<span class="yr ${size}"><span aria-hidden="true">’${String(c).slice(-2)}</span><span class="sr">Class of ${c}</span></span>` : `<span class="yr ${size}" aria-hidden="true">’??</span>`;
const shared = a => a.clubs.filter(c => S.me.clubs.includes(c));
const schoolEnd = () => { const d = new Date(); return d.getMonth() >= 6 ? d.getFullYear() + 1 : d.getFullYear(); };
const classOf = g => schoolEnd() + (12 - g);
const norm = s => String(s ?? '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const toks = q => norm(q).split(' ').filter(Boolean);
const hay = new WeakMap();
function words(a) {
  let w = hay.get(a);
  if (!w) {
    w = norm([a.first, a.last, a.now, a.sub, FIELD[a.field]?.label, STATUS[a.status], a.clubs.join(' '), a.ask.join(' '), a.note, a.path.map(p => p.join(' ')).join(' '), 'class of ' + a.cls, String(a.cls).slice(-2)].join(' ')).split(' ');
    hay.set(a, w);
  }
  return w;
}
const hit = (a, ts) => ts.every(t => words(a).some(w => w.startsWith(t)));
/* the same search the app uses, so "nurse" finds nursing and "bc" finds Boston College. Until it has loaded, words have to start the same way. */
let seek = (list, q) => { const ts = toks(q); return list.filter(a => hit(a, ts)); };
import('../app/js/find.js').then(({find}) => {
  seek = (list, q) => { const real = new Map(list.map(a => [{...a, path: a.path.map(([, where, what]) => ({where, what}))}, a])); return find([...real.keys()], q).map(x => real.get(x)); };
}).catch(() => {});
function hl(text, ts) {
  text = String(text ?? '');
  if (!ts.length) return esc(text);
  const re = new RegExp('\\b(' + ts.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
  return text.split(re).map((p, i) => i % 2 ? `<mark>${esc(p)}</mark>` : esc(p)).join('');
}
const eraOk = (a, e) => e === 'any' || (e === 'college' && a.status === 'college') || (e === 'mid' && a.cls >= 2017 && a.cls <= 2022) || (e === 'early' && a.cls <= 2016);
function score(a, ts) {
  let s = shared(a).length * 3 + (S.me.fields.includes(a.field) ? 2 : 0) + (a.status === 'college' ? 1 : 0) + (a.reply === 'within a day' ? 1 : 0) + (a.isNew ? 1 : 0);
  if (ts.length && ts.some(t => norm(a.first + ' ' + a.last).split(' ').some(w => w.startsWith(t)))) s += 8;
  return s;
}
function filtered() {
  const f = S.f, ts = toks(f.q);
  const list = all().filter(a => (f.field === 'all' || a.field === f.field) && (!f.clubs.length || f.clubs.some(c => a.clubs.includes(c))) && f.open.every(o => a.open.includes(o)) && eraOk(a, f.era));
  const by = {match: (x, y) => score(y, ts) - score(x, ts) || y.cls - x.cls, recent: (x, y) => y.cls - x.cls || x.last.localeCompare(y.last), az: (x, y) => x.last.localeCompare(y.last) || x.first.localeCompare(y.first)}[f.sort] || ((x, y) => 0);
  return (ts.length ? seek(list, f.q) : list).sort(by);
}
const dayGap = t => Math.round((new Date(new Date(t).toDateString()) - new Date(new Date().toDateString())) / DAY);
const wkday = t => new Date(t).toLocaleDateString('en-US', {weekday: 'long'});
/* in a sentence: "sent yesterday", "sent on Tuesday", "sent last week" */
function ago(t) {
  const m = Math.round((Date.now() - t) / 6e4), d = -dayGap(t);
  if (m < 2) return 'just now';
  if (m < 60) return m + ' minutes ago';
  if (d <= 0) return 'today';
  if (d === 1) return 'yesterday';
  if (d < 7) return 'on ' + wkday(t);
  if (d < 14) return 'last week';
  if (d < 28) return ['two', 'three'][d < 21 ? 0 : 1] + ' weeks ago';
  if (d < 60) return 'last month';
  return 'in ' + new Date(t).toLocaleDateString('en-US', {month: 'long'});
}
/* on its own: "Yesterday", "Tuesday", "Last week" */
const said = t => cap(ago(t).replace(/^on /, ''));
/* coming up: "Tomorrow", "This Sunday", "Thursday, January 14" */
function soon(t) {
  const d = dayGap(t);
  if (d === 0) return 'Today';
  if (d === 1) return 'Tomorrow';
  if (d > 1 && d < 7) return 'This ' + wkday(t);
  return new Date(t).toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'});
}
const fmtCall = t => soon(t) + ', ' + evTime(t);
const lcTopic = t => /^[A-Z]{2,}|^[A-Z][a-z]*[A-Z]/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
const pressed = (box, attr, isOn) => $$(`[${attr}]`, box).forEach(b => b.setAttribute('aria-pressed', String(!!isOn(b.getAttribute(attr)))));
const chipBtn = (attr, val, label, ck = true) => `<button type="button" class="chip" ${attr}="${esc(val)}" aria-pressed="false">${ck ? icon('check', 'ck') : ''}${esc(label)}</button>`;

/* ---------- cards and rows ---------- */
function rowHTML(a, ts = []) {
  const sh = shared(a);
  return `<button type="button" class="row" data-alum="${esc(a.id)}">${av(a)}
    <span class="row-main">
      <span class="row-name">${hl(a.first + ' ' + a.last, ts)} ${patch(a.cls)}</span>
      <span class="row-now">${hl(a.now, ts)}</span>
      <span class="row-meta">${a.isNew ? 'New here. ' : ''}${sh.length ? `<b>You too: ${esc(sh.join(', '))}</b>` : hl(a.clubs.join(', '), ts)}</span>
      <span class="sr">Open to ${esc(a.open.map(o => OPEN[o].label.toLowerCase()).join(', '))}</span>
    </span>
  </button>`;
}
function ybHTML(a, tag = 'button') {
  const sh = shared(a);
  const attrs = tag === 'button' ? ` type="button" data-alum="${esc(a.id)}"` : '';
  return `<${tag} class="yb"${attrs}>${av(a, 'xl')}
    <span class="yb-name">${esc(a.first)} ${esc(a.last)} ${patch(a.cls)}</span>
    <span class="yb-now">${esc(a.now)}</span>
    <span class="yb-tags">${sh.length ? `<b>You too: ${esc(sh.join(', '))}</b>` : esc(a.clubs.join(', '))}</span>
  </${tag}>`;
}

/* ---------- views ---------- */
function railEdges() {
  const r = $('#rail'), w = r.parentElement, max = r.scrollWidth - r.clientWidth;
  w.classList.toggle('can-l', r.scrollLeft > 4);
  w.classList.toggle('can-r', r.scrollLeft < max - 4);
}
function renderHome() {
  $('#h-home').textContent = 'Hey ' + S.me.first;
  const mine = all().map(a => [a, shared(a).length]).filter(z => z[1]).sort((p, q) => q[1] - p[1] || q[0].cls - p[0].cls).map(z => z[0]);
  let rail = mine;
  if (mine.length) { $('#rail-title').textContent = 'Did what you do'; $('#rail-sub').textContent = 'Alumni from your sports and clubs.'; }
  else { rail = all().filter(a => a.reply === 'within a day'); $('#rail-title').textContent = 'Quick to reply'; $('#rail-sub').textContent = 'Alumni who usually answer within a day.'; }
  rail = rail.slice(0, 10);
  $('#rail').innerHTML = rail.map(a => ybHTML(a)).join('');
  $('#rail').scrollLeft = 0;
  railEdges();
  let col = all().filter(a => a.status === 'college' && !rail.includes(a));
  if (col.length < 4) col = all().filter(a => a.status === 'college');
  $('#hm-college').innerHTML = col.sort((x, y) => y.cls - x.cls).slice(0, 4).map(a => rowHTML(a)).join('');
  const fid = S.me.fields[0], fl = fid && FIELD[fid];
  const list = fl ? all().filter(a => a.field === fid).slice(0, 4) : ['jamal-thompson', 'aiden-walsh', 'lucas-ferreira', 'ben-adler'].map(byId).filter(Boolean);
  $('#hm-field-title').textContent = fl ? fl.into : 'Other routes';
  $('#hm-field-sub').textContent = fl ? fl.sub : 'Community college, the trades, ROTC and gap years.';
  $('#hm-field').innerHTML = list.map(a => rowHTML(a)).join('');
  const spots = places();
  $('#hm-count').textContent = `${all().length} Tigers went ${spots.length} different ways. Tap a pennant to see who.`;
  hangHome();
  renderEvents();
  renderMyColleges();
  renderOppsHome();
}
function renderExplore(anim) {
  setExMode(S.exMode);
  const f = S.f, ts = toks(f.q), list = filtered();
  const q = $('#q');
  if (q.value !== f.q) q.value = f.q;
  $('#q-clear').hidden = !f.q;
  pressed($('#fieldchips'), 'data-field', v => v === f.field);
  const pills = [...f.clubs.map(c => ['clubs', c, c]), ...f.open.map(o => ['open', o, OPEN[o].label]), ...(f.era !== 'any' ? [['era', f.era, ERAS.find(e => e[0] === f.era)[1]]] : [])];
  $('#active-f').innerHTML = pills.map(([k, v, l]) => `<button type="button" class="pill-x" data-rm="${k}" data-v="${esc(v)}" aria-label="Remove filter: ${esc(l)}">${esc(l)}${icon('close')}</button>`).join('');
  $('#f-count').textContent = pills.length;
  $('#f-count').hidden = !pills.length;
  $('#res-count').textContent = `${list.length} ${list.length === 1 ? 'alum' : 'alumni'}${f.q.trim() ? ` for “${f.q.trim()}”` : ''}`;
  $('#sort').value = f.sort;
  const res = $('#results');
  res.innerHTML = list.map(a => rowHTML(a, ts)).join('');
  $('#empty').hidden = !!list.length;
  if (anim && !calm()) Array.from(res.children).slice(0, 12).forEach((r, i) => r.animate([{opacity: 0, transform: 'translateY(14px)'}, {opacity: 1, transform: 'none'}], {duration: 360, delay: i * 40, easing: EASE, fill: 'backwards'}));
  const fs = $('#f-show');
  if (fs) fs.textContent = `Show ${list.length} ${list.length === 1 ? 'alum' : 'alumni'}`;
}
function reqHTML(r) {
  const a = byId(r.to);
  if (!a) return '';
  const steps = r.type === 'call' ? ['Sent', 'Seen', 'Call booked'] : ['Sent', 'Seen', 'Replied'];
  const lvl = {sent: 1, seen: 2, replied: 3, booked: 3}[r.status] || 1;
  const st = {sent: 'Sent', seen: 'Seen', replied: 'Replied', booked: 'Call booked'}[r.status];
  return `<article class="req${r.fresh ? ' fresh' : ''}">
    <div class="req-head"><button type="button" class="req-who" data-alum="${esc(a.id)}">${av(a, 'sm')}<span><b>${esc(a.first)} ${esc(a.last)}</b><span class="muted">${esc(OPEN[r.type].label)}, sent ${ago(r.at)}</span></span></button><span class="st st-${r.status}">${st}</span></div>
    ${r.topic ? `<p class="req-topic">${esc(r.topic)}</p>` : ''}
    <p class="req-msg">${esc(r.msg)}</p>
    <ol class="steps" aria-label="Progress">${steps.map((s, i) => `<li class="${i < lvl ? 'done' : ''}${r.just && i === lvl - 1 ? ' just' : ''}">${s}</li>`).join('')}</ol>
    ${r.status === 'replied' ? `<div class="reply"><p class="reply-who">${esc(a.first)} replied</p><p>${esc(r.reply)}</p><button type="button" class="thx" data-thank="${esc(a.id)}" aria-pressed="${!!S.thx[a.id]}" style="margin-top:12px">${icon('heart')}${S.thx[a.id] ? 'Thanked' : 'Thank ' + esc(a.first)}</button></div>` : ''}
    ${r.status === 'booked' ? `<div class="booked"><span><b>${esc(fmtCall(r.callAt))}</b>15 minutes. The video link is in your school email.</span></div>` : ''}
  </article>`;
}
function renderReqs() {
  renderChats();
  const open = S.reqs.filter(r => r.status !== 'replied'), done = S.reqs.filter(r => r.status === 'replied');
  $('#n-open').textContent = open.length;
  $('#n-done').textContent = done.length;
  const seg = $('#req-seg');
  seg.style.setProperty('--i', S.reqTab === 'open' ? 0 : 1);
  $$('button', seg).forEach(b => b.setAttribute('aria-selected', String(b.dataset.s === S.reqTab)));
  const list = S.reqTab === 'open' ? open : done;
  $('#req-list').innerHTML = list.length ? list.map(reqHTML).join('') : `<div class="empty"><h2>${S.reqTab === 'open' ? 'Nothing waiting' : 'No answers yet'}</h2><p>${S.reqTab === 'open' ? 'Find someone who did what you want to do and ask them.' : 'Replies show up here, and in your school email.'}</p><button type="button" class="btn dark" data-go="explore">Find someone</button></div>`;
  S.reqs.forEach(r => { delete r.fresh; delete r.just; });
}
function renderYou() {
  $('#me-name').textContent = `${S.me.first} ${S.me.last}`;
  $('#me-av').innerHTML = `<b>${esc(initials(S.me))}</b>`;
  $('#me-btn').textContent = initials(S.me);
  $('#me-btn').setAttribute('aria-label', initials(S.me) + ', your profile');
  $('#me-sub').textContent = `${S.me.grade}th grade, class of ${classOf(S.me.grade)}`;
  const picks = [...S.me.clubs, ...S.me.fields.map(f => FIELD[f]?.label).filter(Boolean)];
  $('#me-chips').innerHTML = picks.length ? esc(picks.join(', ')) : 'Nothing picked yet';
  const seg = $('#hs-seg');
  seg.style.setProperty('--i', S.hs === 'ios' ? 0 : 1);
  $$('button', seg).forEach(b => b.setAttribute('aria-selected', String(b.dataset.hs === S.hs)));
  $('#hs-steps').innerHTML = HS[S.hs].map(s => `<li>${esc(s)}</li>`).join('');
  $('#set-large').checked = !!S.set.large;
  $('#set-calm').checked = !!S.set.calm;
  const mineEv = EVENTS.filter(e => S.rsvp.includes(e.id));
  $('#me-events-card').hidden = !mineEv.length;
  $('#me-events').innerHTML = mineEv.map(evHTML).join('');
  renderYouCols();
  renderYouOpps();
  renderGradCard();
}
function renderSetup() {
  $('#su-title').textContent = S.editing ? 'Your interests' : 'What are you into?';
  $('#su-go').textContent = S.editing ? 'Save' : 'Show alumni';
  $('#su-skip').hidden = !!S.editing;
  pressed($('#su-clubs'), 'data-club', v => S.me.clubs.includes(v));
  pressed($('#su-fields'), 'data-fieldpick', v => S.me.fields.includes(v));
  pressed($('#su-grade'), 'data-grade', v => +v === S.me.grade);
}
function renderAlum(id) {
  const a = byId(id), p = $('#v-alum');
  if (!a) return;
  p.dataset.id = id;
  const sh = shared(a);
  const sim = all().filter(x => x.id !== a.id).map(x => [x, (x.field === a.field ? 2 : 0) + x.clubs.filter(c => a.clubs.includes(c)).length]).filter(z => z[1] > 0).sort((m, n) => n[1] - m[1] || n[0].cls - m[0].cls).slice(0, 4).map(z => z[0]);
  const F = esc(a.first);
  p.innerHTML = `<div class="pbar"><button type="button" class="icon-btn" id="p-back" aria-label="Back">${icon('back')}</button><span class="pbar-title">${F} ${esc(a.last)}</span></div>
  <header class="p-hero"><div class="wall" id="p-wall"></div><div class="p-hero-in">${av(a, 'hero')}<div class="p-id"><h1 tabindex="-1" id="p-h">${F} ${esc(a.last)} ${patch(a.cls)}</h1><p class="p-now">${esc(a.now)}</p><p class="p-sub">${esc(a.sub)}</p></div><div class="p-hang" id="p-hang"></div></div></header>
  <div class="wrap"><div class="prof-in">
    <p class="p-meta"><span>Usually replies ${esc(a.reply)}</span>${a.answered ? `<span>${a.answered} questions answered</span>` : ''}${thanksOf(a) ? `<span>${thanksOf(a)} thank-yous</span>` : ''}${badges(a).map(([ic, l]) => `<span>${l}</span>`).join('')}${a.isNew ? '<span>In review</span>' : ''}</p>
    <div class="p-grid">
      <div class="p-main">
        ${a.note ? `<section><h2>In ${F}'s words</h2><p class="note">${esc(a.note)}</p></section>` : ''}
        ${a.ask.length ? `<section><h2>Ask about</h2><div class="chips">${a.ask.map(t => `<button type="button" class="chip" data-ask data-topic="${esc(t)}">${esc(t)}</button>`).join('')}</div></section>` : ''}
        <section><h2>Path</h2><ol class="path">${a.path.map(([w, where, what], i) => `<li style="--i:${i}"><img src="${FeltWall.still(pathName(a, i))}" alt=""><span><b>${esc(where)}</b><span class="what">${esc(what)}</span><span class="when">${esc(w)}</span></span></li>`).join('')}</ol></section>
        ${a.clubs.length ? `<section><h2>At Newton North</h2><div class="chips">${a.clubs.map(c => `<span class="tag${sh.includes(c) ? ' yes' : ''}">${esc(c)}${sh.includes(c) ? ', you too' : ''}</span>`).join('')}</div></section>` : ''}
      </div>
      <aside class="p-side"><div class="ask-card">
        <h2>Open to</h2>
        <ul class="opento">${a.open.map(o => `<li>${icon(OPEN[o].icon)}<span><b>${OPEN[o].label}</b><small>${OPEN[o].desc}</small></span></li>`).join('')}</ul>
        <button type="button" class="btn dark big" data-ask>Ask ${F}</button>
        <span data-chatslot="${esc(a.id)}" data-cls="big">${chatBtn(a, 'big')}</span>
        <p class="fine">Requests go to ${F}'s email. Your number stays private.</p>
      </div></aside>
    </div>
    ${sim.length ? `<section class="similar"><h2>More like ${F}</h2><div class="list">${sim.map(x => rowHTML(x)).join('')}</div></section>` : ''}
  </div></div>
  <div class="p-cta"><span data-chatslot="${esc(a.id)}" data-cls="big">${chatBtn(a, 'big')}</span><button type="button" class="btn dark big" data-ask>Ask ${F}</button></div>`;
  $('#p-back').addEventListener('click', () => go(S.lastTab, {dir: -1}));
  hangProfile(a);
}
const renderView = t => ({home: renderHome, explore: renderExplore, qa: renderQA, requests: renderReqs, you: renderYou})[t]?.();
function updateDots() { const on = S.unread || unreadChats() > 0; $$('.ndot').forEach(d => { d.hidden = !on; }); }
function setIndicators(tab) {
  const i = TABS.indexOf(tab);
  if (i < 0) return;
  $('.tabs').style.setProperty('--i', i);
  $$('[data-tab]').forEach(b => b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  const tn = $('.tnav'), ta = $(`.tnav [data-tab="${tab}"]`);
  if (tn) { tn.style.setProperty('--x', (ta ? ta.offsetLeft : 0) + 'px'); tn.style.setProperty('--w', (ta ? ta.offsetWidth : 0) + 'px'); }
}


/* ---------- v2: thanks, badges, events, Q&A, teacher, email ---------- */
const thanksOf = a => (a.thanks || 0) + (S.thx[a.id] ? 1 : 0);
function badges(a) {
  const b = [];
  if (a.answered >= 15) b.push(['star', 'Top helper']);
  if (EVENTS.some(e => e.speakers.includes(a.id))) b.push(['mic', 'Event speaker']);
  return b;
}
const evDay = soon;
const evTime = t => new Date(t).toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'});
function evHTML(e) {
  const d = new Date(e.when), going = S.rsvp.includes(e.id);
  return `<button type="button" class="ev" data-ev="${e.id}"><span class="ev-date" aria-hidden="true"><span>${d.toLocaleDateString('en-US', {month: 'short'})}</span><b>${d.getDate()}</b></span>
    <span class="ev-t"><b>${esc(e.title)}</b><span>${esc(evDay(e.when))}, ${esc(evTime(e.when))}</span><span>${esc(e.place)}</span></span>
    <span class="ev-sp">${faces(e.speakers.map(byId))}<span>${going ? "You're going" : e.speakers.length + ' speaking'}</span></span></button>`;
}
function renderEvents() { $('#evs').innerHTML = EVENTS.map(evHTML).join(''); }
let evOpen = null;
function renderEventPanel() {
  const e = EVENTS.find(x => x.id === evOpen);
  if (!e) return;
  const going = S.rsvp.includes(e.id);
  $('#ev-panel').innerHTML = `<div class="dlg-head"><h2 id="ev-title">${esc(e.title)}</h2><button type="button" class="icon-btn" data-close aria-label="Close">${icon('close')}</button></div>
  <div class="dlg-body">
    <div class="ev-info"><p>${icon('cal')}<span>${esc(evDay(e.when))}, ${esc(evTime(e.when))} to ${esc(e.end)}</span></p><p>${icon('pin')}<span>${esc(e.place)}</span></p><p>${icon('group')}<span>${e.going + (going ? 1 : 0)} students going</span></p></div>
    <p>${esc(e.desc)}</p>
    <h3>Speakers</h3>
    <div class="list" style="margin-top:0">${e.speakers.map(byId).filter(Boolean).map(a => rowHTML(a)).join('')}</div>
  </div>
  <div class="dlg-foot"><span class="fine">${going ? "You're on the list. You'll get a reminder the day before." : 'Free and open to every Newton North student.'}</span><button type="button" class="btn ${going ? 'ghost' : 'dark'} big" id="ev-go">${going ? "Can't make it" : "I'm going"}</button></div>`;
}
function openEvent(id) { evOpen = id; renderEventPanel(); openDlg($('#d-event')); }

function qaList() {
  const list = [...S.posts, ...QA], n = q => q.same + (S.same[q.id] ? 1 : 0);
  if (S.qaSort === 'new') return list.sort((x, y) => y.at - x.at);
  if (S.qaSort === 'open') return list.filter(q => !q.answers.length).sort((x, y) => y.at - x.at);
  return list.sort((x, y) => n(y) - n(x));
}
function qHTML(q) {
  const mine = !!S.same[q.id];
  const waitMsg = q.topic === 'Other' ? 'Waiting for an answer. Alumni got an email about it.' : `Waiting for an answer. Alumni who know about ${q.topic.toLowerCase()} got an email about it.`;
  return `<article class="qcard${q.fresh ? ' fresh' : ''}">
    <p class="q-meta">${q.name ? esc(q.name) : 'A ' + esc(q.by.toLowerCase())} asked ${ago(q.at)} about ${esc(q.topic.toLowerCase())}</p>
    <h2 class="q-text">${esc(q.text)}</h2>
    <div class="q-acts"><button type="button" class="chip" data-same="${esc(q.id)}" data-n="${q.same}" aria-pressed="${mine}">${icon('up')}Same question<b>${q.same + (mine ? 1 : 0)}</b></button><span>${q.answers.length ? q.answers.length + (q.answers.length === 1 ? ' answer' : ' answers') : 'No answers yet'}</span></div>
    ${q.answers.map((x, i) => {
      const a = byId(x.by);
      if (!a) return '';
      const k = q.id + ':' + i, t = !!S.athx[k];
      return `<div class="ans">${av(a)}<div><button type="button" class="ans-who" data-alum="${esc(a.id)}">${esc(a.first)} ${esc(a.last)} ${patch(a.cls)}</button><span class="ans-now">${esc(a.now)}</span><p>${esc(x.text)}</p><button type="button" class="thx" data-athx="${esc(k)}" data-n="${x.thanks}" aria-pressed="${t}">${icon('heart')}<span>${t ? 'Thanked' : 'Thanks'}</span><b>${x.thanks + (t ? 1 : 0)}</b></button></div></div>`;
    }).join('')}
    ${q.answers.length ? '' : `<p class="wait">${esc(waitMsg)}</p>`}
  </article>`;
}
function renderQA() {
  const seg = $('#qa-seg'), i = Math.max(0, ['top', 'new', 'open'].indexOf(S.qaSort));
  seg.style.setProperty('--i', i);
  $$('button', seg).forEach(b => b.setAttribute('aria-selected', String(b.dataset.qs === S.qaSort)));
  const list = qaList();
  $('#qlist').innerHTML = list.length ? list.map(qHTML).join('') : '<p class="wait">Every question has an answer right now. Ask something new.</p>';
  S.posts.forEach(q => { delete q.fresh; });
}

const pendingList = () => [...S.extra.filter(a => a.isNew), ...PENDING.filter(a => !S.approved.includes(a.id) && !S.declined.includes(a.id))];
function renderTeacher() {
  const pend = pendingList();
  const reqs = [...S.reqs.map(r => ({...r, from: `${S.me.first} ${S.me.last[0]}., ${S.me.grade}th grade`})), ...TEACH_REQS].sort((x, y) => y.at - x.at);
  const answered = reqs.filter(r => r.status === 'replied' || r.status === 'booked').length;
  const stats = [[all().filter(a => !a.isNew).length, 'Alumni', false], [pend.length + oppsPending().length, 'Waiting', pend.length + oppsPending().length > 0], [reqs.length, 'Requests', false], [(reqs.length ? Math.round(answered / reqs.length * 100) : 0) + '%', 'Answered', false]];
  $('#t-stats').innerHTML = stats.map(([n, l, hot]) => `<div class="stat${hot ? ' hot' : ''}"><b>${n}</b><span>${l}</span></div>`).join('');
  $('#t-pend').innerHTML = pend.length ? pend.map(a => `<article class="pcard">${av(a)}<div><b>${esc(a.first)} ${esc(a.last)} ${patch(a.cls)}</b><span>${esc(a.now)}</span><small>${esc(a.email || 'Signed up in this browser')}</small></div><div class="btns"><button type="button" class="btn dark" data-approve="${esc(a.id)}">${icon('check')}Approve</button><button type="button" class="btn ghost" data-decline="${esc(a.id)}">Decline</button></div></article>`).join('') : '<p class="wait">Nobody is waiting. New alumni sign-ups show up here.</p>';
  const ST = {sent: 'Sent', seen: 'Seen', replied: 'Replied', booked: 'Call booked'};
  $('#t-reqs').innerHTML = reqs.map(r => {
    const a = byId(r.to) || PENDING.find(p => p.id === r.to);
    if (!a) return '';
    const days = Math.floor((Date.now() - r.at) / DAY), late = r.status === 'sent' && days >= 7, fl = !!S.flags[r.id];
    return `<div class="treq"><p><b>${esc(r.from)}</b> to <b>${esc(a.first)} ${esc(a.last)}</b><span class="muted">${esc(OPEN[r.type].label)}${r.topic ? ', ' + esc(r.topic) : ''}. ${late ? `<span class="late">No reply in ${days} days</span>` : esc(ST[r.status]) + ' ' + ago(r.at)}</span></p><button type="button" class="chip flag" data-flag="${esc(r.id)}" aria-pressed="${fl}">${icon('flag')}${fl ? 'Flagged' : 'Flag'}</button></div>`;
  }).join('');
  const top = all().filter(a => !a.isNew).sort((x, y) => thanksOf(y) - thanksOf(x)).slice(0, 5);
  $('#t-lead').innerHTML = top.map(a => `<div class="lead">${av(a, 'sm')}<span><b>${esc(a.first)} ${esc(a.last)}</b><small>${esc(a.now)}</small></span><span class="n">${thanksOf(a)}</span></div>`).join('');
  const oc = S.chats.filter(c => c.status === 'open');
  $('#t-chats').innerHTML = oc.length ? oc.map(c => { const a = byId(c.with); if (!a) return ''; const fl = !!S.flags[c.id]; return `<div class="treq"><p><b>${esc(S.me.first)} ${esc(S.me.last[0])}.</b> and <b>${esc(a.first)} ${esc(a.last)}</b><span class="muted">${c.msgs.length} message${c.msgs.length === 1 ? '' : 's'}. Both said yes.</span></p><button type="button" class="chip flag" data-flag="${esc(c.id)}" aria-pressed="${fl}">${icon('flag')}${fl ? 'Flagged' : 'Flag'}</button></div>`; }).join('') : '<p class="wait">No open chats right now.</p>';
  const op = oppsPending();
  $('#t-opps').innerHTML = op.length ? op.map(o => { const a = byId(o.by); return `<article class="pcard">${a ? av(a) : ''}<div><b>${esc(o.title)}</b><span>${esc(o.org)}${a ? '. Posted by ' + esc(a.first) + ' ' + esc(a.last) : ''}.</span><small>${esc((OTYPE[o.type] || OTYPE.intern)[0])}, ${esc(o.pay)}, ${esc(o.grades)}</small></div><div class="btns"><button type="button" class="btn dark" data-oapprove="${esc(o.id)}">${icon('check')}Approve</button><button type="button" class="btn ghost" data-odecline="${esc(o.id)}">Decline</button></div></article>`; }).join('') : '<p class="wait">No opportunities waiting.</p>';
  $('#t-grad').checked = S.tset.grad !== false;
  $('#t-chatson').checked = S.tset.chats !== false;
  $('#t-approve').checked = !!S.tset.approve;
  $('#t-nudge').checked = !!S.tset.nudge;
}

function mailHTML(a, r) {
  const me = S.me, sh = shared(a), tl = r.topic ? lcTopic(r.topic) : '';
  const subj = {q: `${me.first} from Newton North has a question${tl ? ' about ' + tl : ''}`, call: `${me.first} from Newton North would like a 15-minute call`, club: 'A Newton North club would like you to visit', shadow: `${me.first} from Newton North asked to shadow you`}[r.type];
  return `<div class="mail" aria-label="Email preview">
    <div class="mail-head"><p><b>From</b>Northbound</p><p><b>To</b>${esc(a.first)} ${esc(a.last)}</p><p><b>Subject</b>${esc(subj)}</p></div>
    <div class="mail-body">
      <p>Hi ${esc(a.first)},</p>
      <p>${esc(me.first)}, a ${esc(GRADES[me.grade])}${sh.length ? ' who does ' + esc(sh.join(' and ')) : ''}, sent you a request${tl ? ' about ' + esc(tl) : ''}:</p>
      <blockquote>${esc(r.msg)}</blockquote>
      <p>Reply to this email to answer. Your reply goes to ${esc(me.first)}'s school inbox and shows up in the app.</p>
      <p class="mail-btns"><span class="btn dark">Reply</span><span class="btn ghost">Pause</span></p>
      <p class="fine">You're getting this because you signed up for Northbound. A Newton North teacher can see every request.</p>
    </div></div>`;
}
function openSignin() { $('#si-err').hidden = true; openDlg($('#d-signin')); }
function thank(id, el) {
  const a = byId(id);
  if (!a) return;
  if (S.thx[id]) delete S.thx[id]; else S.thx[id] = true;
  save();
  $$('[data-thank]').forEach(b => { if (b.dataset.thank !== id) return; b.setAttribute('aria-pressed', String(!!S.thx[id])); b.innerHTML = icon('heart') + (S.thx[id] ? 'Thanked' : 'Thank ' + esc(a.first)); });
  if (S.thx[id]) { toast(`${a.first} gets your thank-you note`); burst(el); }
}


/* ---------- v3: motion helpers ---------- */
function confetti(x, y) {
  if (calm()) return;
  const host = $('dialog[open]') || document.body, cols = ['#f47b20', '#17140f', '#ffffff', '#c8c5c0'];
  for (let i = 0; i < 38; i++) {
    const p = document.createElement('i');
    p.className = 'cf';
    p.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % 4]};width:${5 + Math.random() * 6}px;height:${9 + Math.random() * 9}px;`;
    host.appendChild(p);
    const ang = Math.random() * Math.PI * 2, dist = 70 + Math.random() * 170, dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist - 70;
    p.animate([{transform: 'translate(-50%,-50%) rotate(0deg)', opacity: 1}, {transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 160}px)) rotate(${Math.random() * 720 - 360}deg)`, opacity: 0}], {duration: 900 + Math.random() * 700, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards'}).onfinish = () => p.remove();
  }
}
function burst(el) {
  if (calm() || !el) return;
  const r = el.getBoundingClientRect(), host = $('dialog[open]') || document.body;
  for (let i = 0; i < 8; i++) {
    const p = document.createElement('i'), a = i / 8 * Math.PI * 2;
    p.className = 'cf';
    p.style.cssText = `left:${r.left + 22}px;top:${r.top + r.height / 2}px;width:6px;height:6px;border-radius:50%;background:${i % 2 ? '#f47b20' : '#c8293d'}`;
    host.appendChild(p);
    p.animate([{transform: 'translate(-50%,-50%) scale(1)', opacity: 1}, {transform: `translate(calc(-50% + ${Math.cos(a) * 28}px), calc(-50% + ${Math.sin(a) * 28}px)) scale(.3)`, opacity: 0}], {duration: 560, easing: 'cubic-bezier(.2,.7,.3,1)'}).onfinish = () => p.remove();
  }
}
function countUp(root) {
  $$('[data-count]', root).forEach(el => {
    const n = +el.dataset.count || 0;
    if (calm()) { el.textContent = n; return; }
    const t0 = performance.now(), dur = 1100;
    const step = t => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}


/* ---------- v3: chats ---------- */
const liveChat = id => S.chats.find(c => c.with === id && ['open', 'pending-me', 'pending-alum'].includes(c.status));
const unreadChats = () => S.chats.reduce((n, c) => n + (c.status === 'open' ? (c.unread || 0) : c.status === 'pending-me' ? 1 : 0), 0);
function chatBtn(a, cls) {
  if (!a || !a.open.includes('chat') || S.tset.chats === false) return '';
  const c = liveChat(a.id);
  if (c?.status === 'open') return `<button type="button" class="btn ghost ${cls}" data-chat="${c.id}">${icon('chat2')}Open chat</button>`;
  if (c?.status === 'pending-alum') return `<button type="button" class="btn ghost ${cls}" data-chat-demo="${c.id}">${icon('clock')}Invite sent</button>`;
  if (c?.status === 'pending-me') return `<button type="button" class="btn ghost ${cls}" data-chat-accept="${c.id}">${icon('check')}Accept chat</button>`;
  return `<button type="button" class="btn ghost ${cls}" data-chat-invite="${esc(a.id)}">${icon('chat2')}Start chat</button>`;
}
function refreshChatSlots() { $$('[data-chatslot]').forEach(s => { s.innerHTML = chatBtn(byId(s.dataset.chatslot), s.dataset.cls || ''); }); }
function chatRowHTML(c) {
  const a = byId(c.with);
  if (!a) return '';
  if (c.status === 'open') {
    const m = c.msgs[c.msgs.length - 1];
    return `<button type="button" class="chat-row" data-chat="${c.id}">${av(a)}<span class="cr-main"><b>${esc(a.first)} ${esc(a.last)}</b><span class="cr-last">${m ? (m.me ? 'You: ' : '') + esc(m.text) : 'Say hi'}</span></span><span class="cr-end"><time>${m ? esc(dayGap(m.at) === 0 ? evTime(m.at) : said(m.at)) : ''}</time>${c.unread ? `<span class="badge-n">${c.unread}</span>` : ''}</span></button>`;
  }
  if (c.status === 'pending-me') return `<div class="chat-inv">${av(a)}<div><b>${esc(a.first)} ${esc(a.last)} invited you to chat</b><span>${esc(c.note || 'The chat opens once you say yes too.')}</span><div class="btns"><button type="button" class="btn dark" data-chat-accept="${c.id}">${icon('check')}Accept</button><button type="button" class="btn ghost" data-chat-no="${c.id}">Not now</button></div></div></div>`;
  return `<div class="chat-inv wait-inv">${av(a)}<div><b>Waiting for ${esc(a.first)} to say yes</b><span>You sent a chat invite ${esc(ago(c.at))}.</span><div class="btns"><button type="button" class="btn ghost" data-chat-demo="${c.id}">See demo</button><button type="button" class="btn text" data-chat-cancel="${c.id}">Cancel</button></div></div></div>`;
}
function renderChats() {
  const box = $('#chat-list');
  if (!box) return;
  const t = c => c.msgs.length ? c.msgs[c.msgs.length - 1].at : c.at;
  const list = S.chats.filter(c => ['open', 'pending-me', 'pending-alum'].includes(c.status)).sort((x, y) => (y.status === 'pending-me') - (x.status === 'pending-me') || t(y) - t(x));
  box.innerHTML = list.length ? list.map(chatRowHTML).join('') : `<div class="chat-empty"><p><b>No chats yet</b><span>Invite an alum to chat from their profile. It opens once you both say yes.</span></p></div>`;
}
const dayLabel = said;
function msgsHTML(c) {
  let last = '';
  return c.msgs.map(m => {
    const day = new Date(m.at).toDateString(), sep = day !== last ? `<p class="ch-day">${esc(dayLabel(m.at))}</p>` : '';
    last = day;
    return sep + `<div class="bub ${m.me ? 'mine' : 'theirs'}"><p>${esc(m.text)}</p><time>${esc(evTime(m.at))}</time></div>`;
  }).join('');
}
function renderChat(id) {
  const c = S.chats.find(x => x.id === id), a = c && byId(c.with), p = $('#v-chat');
  if (!a) return;
  p.dataset.id = id;
  c.unread = 0;
  save(); updateDots();
  const F = esc(a.first);
  p.innerHTML = `<div class="pbar"><button type="button" class="icon-btn" id="ch-back" aria-label="Back">${icon('back')}</button><button type="button" class="ch-who" data-alum="${esc(a.id)}">${av(a, 'sm')}<span><b>${F} ${esc(a.last)}</b><small>Class of ${a.cls}</small></span></button><button type="button" class="icon-btn" id="ch-more" aria-label="Chat options" aria-expanded="false">${icon('dots')}</button><div class="ch-menu" id="ch-menu" hidden><button type="button" data-alum="${esc(a.id)}">View profile</button><button type="button" id="ch-report">Report a problem</button><button type="button" id="ch-leave">Leave chat</button></div></div>
  <div class="ch-scroll" id="ch-scroll">
    <p class="ch-safe"><span>You and ${F} both said yes, so this chat is open. Teachers can see chats, and phone numbers, emails and social handles are blocked.</span></p>
    <p class="fine ch-demo">Demo: ${F}'s replies are automatic.</p>
    <div class="ch-msgs" id="ch-msgs" aria-live="polite">${msgsHTML(c)}</div>
    <div class="ch-tw"><div class="typing" id="ch-typing" hidden><span></span><span></span><span></span></div></div>
  </div>
  <form class="composer" id="ch-form"><label class="sr" for="ch-input">Message ${F}</label><input id="ch-input" autocomplete="off" placeholder="Message ${F}" maxlength="500" enterkeyhint="send"><button type="submit" class="send" id="ch-send" aria-label="Send" disabled>${icon('send')}</button><p class="ch-warn" id="ch-warn" role="alert" hidden></p></form>`;
  $('#ch-back').addEventListener('click', () => go(S.lastTab, {dir: -1}));
}
function scrollChat(smooth) { const s = $('#ch-scroll'); if (s) s.scrollTo({top: s.scrollHeight, behavior: smooth && !calm() ? 'smooth' : 'auto'}); }
function drawMsgs(c) { const box = $('#ch-msgs'); if (!box) return; box.innerHTML = msgsHTML(c); box.lastElementChild?.classList.add('pop'); scrollChat(true); }
const replyTimers = new Map();
function sendChat() {
  const id = $('#v-chat').dataset.id, c = S.chats.find(x => x.id === id), inp = $('#ch-input');
  if (!c || c.status !== 'open' || !inp) return;
  const a = byId(c.with), text = inp.value.trim();
  if (!text) return;
  const bad = /(\+?\d[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/.test(text) ? 'Phone numbers' : /\S+@\S+\.\S+/.test(text) ? 'Email addresses' : /(^|\s)@[a-z0-9_.]{2,}/i.test(text) ? 'Social handles' : '';
  const w = $('#ch-warn');
  if (bad) { w.textContent = `${bad} are blocked in chats to keep everyone safe. Keep it here in the app.`; w.hidden = false; w.classList.remove('shake'); w.getBoundingClientRect(); if (!calm()) w.classList.add('shake'); return; }
  w.hidden = true;
  c.msgs.push({me: true, text, at: Date.now()});
  inp.value = ''; heed(inp, '');
  $('#ch-send').disabled = true;
  save(); drawMsgs(c); renderChats();
  clearTimeout(replyTimers.get(c.id + 't')); clearTimeout(replyTimers.get(c.id));
  replyTimers.set(c.id + 't', setTimeout(() => { if (cur.chat === c.id) { $('#ch-typing').hidden = false; scrollChat(true); } }, calm() ? 0 : 700));
  replyTimers.set(c.id, setTimeout(() => {
    const r = CHAT_REPLIES[(c.ri || 0) % CHAT_REPLIES.length](a);
    c.ri = (c.ri || 0) + 1;
    c.msgs.push({me: false, text: r, at: Date.now()});
    if (cur.chat === c.id) { $('#ch-typing').hidden = true; drawMsgs(c); }
    else { c.unread = (c.unread || 0) + 1; updateDots(); toast(`${a.first} replied in your chat`); }
    save(); renderChats();
  }, calm() ? 500 : 2600));
}
let cd = null;
function renderChatDlg() {
  const a = byId(cd.alum), F = esc(a.first), me = S.me, sh = shared(a);
  const art = st => `<div class="link-art ${st}" aria-hidden="true">${av(me, 'lg')}<span class="link-lock">${icon(st === 'linked' ? 'check' : 'lock')}</span>${av(a, 'lg')}</div>`;
  const head = t => `<div class="dlg-head"><h2 id="cd-title">${t}</h2><button type="button" class="icon-btn" data-close aria-label="Close">${icon('close')}</button></div>`;
  let h;
  if (cd.state === 'invite') h = head(`Chat with ${F}?`) + `<div class="dlg-body">${art('pending')}<ul class="cd-points"><li>${F} gets an invite and can say yes or no.</li><li>The chat opens only when you both say yes.</li><li>Teachers can see chats. Phone numbers, emails and social handles are blocked.</li><li>Either of you can leave anytime.</li></ul><label class="agree" for="cd-agree"><input type="checkbox" id="cd-agree"><span>I'll keep it respectful and follow school rules.</span></label></div><div class="dlg-foot"><button type="button" class="btn text" data-close>Cancel</button><button type="button" class="btn dark big" id="cd-send" disabled>Send invite</button></div>`;
  else if (cd.state === 'sent') h = head('Invite sent') + `<div class="dlg-body">${art('pending waiting')}<p class="cd-msg">${F} gets your invite by email. The chat opens once ${F} says yes too.</p></div><div class="dlg-foot"><button type="button" class="btn text" data-close>Done</button><button type="button" class="btn dark big" id="cd-demo">See demo</button></div>`;
  else if (cd.state === 'alum') h = head(`What ${F} sees`) + `<div class="dlg-body"><div class="notif"><p class="notif-app"><span class="mark sm" aria-hidden="true">${MARK}</span>Northbound<time>now</time></p><p><b>${esc(me.first)} ${esc(me.last)}, a ${esc(GRADES[me.grade] || 'student')} at Newton North, wants to chat with you.</b></p><p>${sh.length ? `${esc(me.first)} does ${esc(sh.join(' and '))}, like you did. ` : ''}Nothing opens unless you say yes.</p></div><p class="fine" style="margin-top:12px">Demo: answer as ${F} to see both sides.</p></div><div class="dlg-foot"><button type="button" class="btn ghost big" id="cd-no">Not now</button><button type="button" class="btn dark big" id="cd-yes">${icon('check')}Accept</button></div>`;
  else if (cd.state === 'linked') h = head("You're connected") + `<div class="dlg-body">${art('linked')}<p class="cd-msg">You and ${F} both said yes, so your chat is open.</p></div><div class="dlg-foot"><button type="button" class="btn text" data-close>Later</button><button type="button" class="btn dark big" id="cd-open">${icon('chat2')}Open chat</button></div>`;
  else h = head('Not right now') + `<div class="dlg-body">${art('pending')}<p class="cd-msg">${F} said not now, and that's okay. You can still send ${F} a question or call request anytime.</p></div><div class="dlg-foot"><span></span><button type="button" class="btn dark big" data-close>Got it</button></div>`;
  $('#cd-panel').innerHTML = h;
}
function openChatDlg(alumId, state, chatId) { cd = {alum: alumId, chat: chatId || null, state}; renderChatDlg(); openDlg($('#d-chat')); }
function openChatFor(c) {
  c.status = 'open';
  if (!c.msgs.length) c.msgs = [{me: false, text: c.first || `Hi ${S.me.first}! Happy to chat. What's on your mind?`, at: Date.now()}];
  c.unread = 1;
  save(); refreshChatSlots(); renderChats(); updateDots();
}
function acceptInvite(id, el) {
  const c = S.chats.find(x => x.id === id);
  if (!c) return;
  const r = el?.getBoundingClientRect();
  openChatFor(c);
  if (r) confetti(r.left + r.width / 2, r.top + r.height / 2);
  toast(`You and ${byId(c.with).first} both said yes. Chat is open.`);
}

/* ---------- v3: pushed screens (profile, chat) ---------- */
const PUSH = {alum: false, chat: false};
let pushZ = 6;
function openPush(kind, render, tab) {
  const p = $('#v-' + kind);
  render();
  if (PUSH[kind]) return false;
  PUSH[kind] = true;
  clearTimeout(p._t);
  p.classList.remove('snap');
  $('#s-app').classList.add('pushed');
  $('#v-' + tab)?.classList.add('under');
  p.style.zIndex = ++pushZ;
  p.classList.add('on');
  p.getBoundingClientRect();
  p.classList.add('in');
  return true;
}
function closePush(kind, inst) {
  const p = $('#v-' + kind);
  if (!PUSH[kind]) return;
  PUSH[kind] = false;
  if (!PUSH.alum && !PUSH.chat) { $('#s-app').classList.remove('pushed'); $$('.view.under').forEach(v => v.classList.remove('under')); }
  if (inst) p.classList.add('snap');
  p.classList.remove('in');
  clearTimeout(p._t);
  p._t = setTimeout(() => { if (!PUSH[kind]) p.classList.remove('on', 'snap'); }, inst ? 0 : 460);
}
/* the portrait you tapped flies into the profile */
let from = null;
document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-alum]'), im = b && $('.av img', b);
  from = im ? {id: b.dataset.alum, r: im.getBoundingClientRect(), at: performance.now()} : null;
}, true);
function flyFace(id) {
  const to = $('#v-alum .av.hero'), f = from;
  from = null;
  if (!f || !to || f.id !== id || calm() || performance.now() - f.at > 900 || !f.r.width) return;
  const p = $('#v-alum'), px = p.getBoundingClientRect(), r = to.getBoundingClientRect(), x = r.left - new DOMMatrix(getComputedStyle(p).transform).m41, c = $('img', to).cloneNode();
  if (px.width < 10) return;
  c.className = 'fly';
  c.style.cssText = `left:${x}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  document.body.appendChild(c);
  to.style.visibility = 'hidden';
  c.animate([{transform: `translate(${f.r.left - x}px,${f.r.top - r.top}px) scale(${f.r.width / r.width},${f.r.height / r.height})`}, {transform: 'none'}], {duration: 520, easing: EASE}).onfinish = () => { to.style.visibility = ''; c.remove(); };
}
function openAlum(id, tab, inst) {
  const p = $('#v-alum');
  if (PUSH.alum && p.dataset.id === id) return;
  const fresh = openPush('alum', () => renderAlum(id), tab);
  p.scrollTop = 0;
  if (fresh && !inst) flyFace(id);
  if (!fresh && !inst) $('.prof-in', p)?.animate([{opacity: 0, transform: 'translateX(28px)'}, {opacity: 1, transform: 'none'}], {duration: 340, easing: EASE});
  $('#p-h')?.focus({preventScroll: true});
}
function openChat(id, tab) {
  if (PUSH.chat && $('#v-chat').dataset.id === id) return;
  openPush('chat', () => renderChat(id), tab);
  scrollChat(false);
}


/* ---------- v4: colleges ---------- */
const colAlumni = name => all().filter(a => a.path.some((p, i) => p[1] === name || (i && pathName(a, i) === name)));
/* the pennant for one stop on someone's path */
const pathName = (a, i) => {
  const [, where, what] = a.path[i];
  if (/apprenticeship/i.test(where)) return 'Union apprenticeship';
  return where;
};
/* every place a Tiger went, in the order they hang on the wall */
function places() {
  const out = [];
  for (const a of all()) a.path.forEach((p, i) => {
    const n = pathName(a, i);
    if (i && (FeltWall.names.includes(n) || COLLEGES.some(c => c[0] === n)) && !out.includes(n)) out.push(n);
    if (/ROTC/.test(p[2]) && !out.includes('Army ROTC')) out.push('Army ROTC');
  });
  return out;
}
const colShort = name => (COLLEGES.find(c => c[0] === name) || [name, name.split(' ').map(w => w[0]).join('').slice(0, 5).toUpperCase()])[1];
const pennant = (name, empty) => `<img class="pennant${empty ? ' empty' : ''}" src="${FeltWall.still(name)}" alt="">`;
const tigers = n => `${n} ${n === 1 ? 'Tiger' : 'Tigers'}`;
const faces = list => `<span class="faces" aria-hidden="true">${list.filter(Boolean).slice(0, 4).map(a => av(a, 'xs')).join('')}</span>`;
function colCardHTML(name) {
  const al = colAlumni(name);
  return `<button type="button" class="col-card" data-college="${esc(name)}">${pennant(name, !al.length)}<b>${esc(name)}</b>${al.length ? `<span class="col-n">${tigers(al.length)} there</span>${faces(al)}` : '<span class="col-n">No Tigers yet</span>'}</button>`;
}
function renderMyColleges() {
  const box = $('#mycols');
  if (!box) return;
  box.innerHTML = S.myColleges.map(colCardHTML).join('') + `<button type="button" class="col-card add" data-cols-edit>${icon('plus')}<b>Add college</b><span class="col-n">See which Tigers went there</span></button>`;
}
function renderYouCols() {
  const box = $('#me-cols');
  if (!box) return;
  box.textContent = S.myColleges.length ? S.myColleges.join(', ') : 'None yet';
}
function openCollege(name) {
  const al = colAlumni(name);
  $('#college-panel').innerHTML = `<div class="dlg-head"><h2 id="col-title">${esc(name)}</h2><button type="button" class="icon-btn" data-close aria-label="Close">${icon('close')}</button></div>
  <div class="dlg-body"><div class="col-hero" id="col-hang"></div><p class="lede">${name === 'Newton North' ? 'Where every one of them started.' : /^(Union|Army|Gap)/.test(name) ? `${tigers(al.length)} went this way. Ask how it really went.` : al.length ? `${tigers(al.length)} from Newton North went here. Ask what it's really like.` : `No Tigers at ${esc(name)} on Northbound yet.`}</p>
  ${al.length ? `<div class="list" style="margin-top:0">${al.map(a => rowHTML(a)).join('')}</div>` : `<p class="lede">Know someone from North who goes there? Send them an invite.</p><div class="btns" style="margin-top:14px"><button type="button" class="btn dark" id="col-invite">Invite alum</button></div>`}</div>`;
  openDlg($('#d-college'));
  hang('college', $('#col-hang'), [{name}], {tallest: 190, pad: () => 24});
}
function renderColPicker() {
  const q = norm($('#cl-q').value);
  $('#cl-sel').innerHTML = S.myColleges.length ? S.myColleges.map(n => `<button type="button" class="chip on" data-colrm="${esc(n)}" aria-label="Remove ${esc(n)}">${esc(n)}${icon('close')}</button>`).join('') : '<span class="muted">Nothing picked yet. Add a few below.</span>';
  const names = COLLEGES.map(c => c[0]).filter(n => !q || norm(n).includes(q));
  $('#cl-list').innerHTML = names.length ? names.map(n => { const k = colAlumni(n).length, on = S.myColleges.includes(n); return `<button type="button" class="cl-row" data-coltog="${esc(n)}" aria-pressed="${on}"><span><b>${esc(n)}</b><small>${k ? tigers(k) + ' there' : 'No Tigers yet'}</small></span><span class="cl-act">${icon(on ? 'check' : 'plus')}${on ? 'Added' : 'Add'}</span></button>`; }).join('') : '<p class="wait">No match. Check the spelling or pick from the list.</p>';
  $('#cl-count').textContent = `${S.myColleges.length} of 12 picked`;
}
function openColPicker() { $('#cl-q').value = ''; renderColPicker(); openDlg($('#d-cols')); }

/* ---------- v4: opportunities ---------- */
const allOpps = () => [...S.oppPosted.filter(o => !S.oppNo.includes(o.id)), ...OPP_PENDING.filter(o => S.oppOk.includes(o.id)).map(o => ({...o, pending: false})), ...OPPS];
const oppsPending = () => [...S.oppPosted.filter(o => o.pending && !S.oppNo.includes(o.id)), ...OPP_PENDING.filter(o => !S.oppOk.includes(o.id) && !S.oppNo.includes(o.id))];
const findOpp = id => allOpps().find(o => o.id === id) || OPP_PENDING.find(o => o.id === id);
const dueText = o => o.due ? 'Apply by ' + new Date(o.due).toLocaleDateString('en-US', {month: 'long', day: 'numeric'}) : 'Apply anytime';
function oppHTML(o, compact) {
  const a = byId(o.by), T = OTYPE[o.type] || OTYPE.intern, sv = S.saved.includes(o.id), ap = !!S.applied[o.id];
  return `<article class="opp${compact ? ' compact' : ''}">
    <div class="opp-top"><span class="okind">${T[0]}, ${esc(o.pay.toLowerCase())}${o.pending ? '. In review' : ''}${ap ? '. Applied' : ''}</span><button type="button" class="save" data-save="${esc(o.id)}" aria-pressed="${sv}" aria-label="Save ${esc(o.title)}">${icon('bookmark')}</button></div>
    <h3>${esc(o.title)}</h3>
    <p class="org">${esc(o.org)}</p>
    <p class="ometa">${esc(o.when)}. ${esc(o.grades)}. ${esc(dueText(o))}.</p>
    <div class="ofoot">${a ? `<button type="button" class="oby" data-alum="${esc(a.id)}">${av(a, 'sm')}<span>${esc(a.first)} ${esc(a.last)}</span></button>` : '<span></span>'}<button type="button" class="btn dark" data-opp="${esc(o.id)}">${ap ? 'View' : 'Apply'}</button></div>
  </article>`;
}
function renderOpps(anim) {
  const box = $('#opps');
  if (!box) return;
  pressed($('#otype'), 'data-otype', v => v === S.oppType);
  const list = allOpps().filter(o => S.oppType === 'all' || o.type === S.oppType).sort((x, y) => (y.at || 0) - (x.at || 0));
  box.innerHTML = list.length ? list.map(o => oppHTML(o)).join('') : '<p class="wait">Nothing here yet. Alumni post new ones all the time.</p>';
  $('#opp-count').textContent = `${list.length} ${list.length === 1 ? 'opportunity' : 'opportunities'}`;
  if (anim && !calm()) Array.from(box.children).slice(0, 8).forEach((r, i) => r.animate([{opacity: 0, transform: 'translateY(14px)'}, {opacity: 1, transform: 'none'}], {duration: 360, delay: i * 50, easing: EASE, fill: 'backwards'}));
}
function renderOppsHome() {
  const box = $('#opps-home');
  if (box) box.innerHTML = allOpps().filter(o => !o.pending).sort((x, y) => (y.at || 0) - (x.at || 0)).slice(0, 3).map(o => oppHTML(o, true)).join('');
}
function renderYouOpps() {
  const ids = [...new Set([...Object.keys(S.applied), ...S.saved])], list = ids.map(findOpp).filter(Boolean);
  $('#me-opps-card').hidden = !list.length;
  $('#me-opps').innerHTML = list.map(o => `<button type="button" class="mini-row" data-opp="${esc(o.id)}"><span><b>${esc(o.title)}</b><span class="muted">${esc(o.org)}</span></span><span class="tag${S.applied[o.id] ? ' yes' : ''}">${S.applied[o.id] ? 'Applied' : 'Saved'}</span></button>`).join('');
}
const refreshOpps = () => { renderOpps(); renderOppsHome(); renderYouOpps(); };
function setExMode(m, anim) {
  S.exMode = m;
  const seg = $('#ex-seg');
  seg.style.setProperty('--i', m === 'opps' ? 1 : 0);
  $$('button', seg).forEach(b => b.setAttribute('aria-selected', String(b.dataset.ex === m)));
  $('#ex-people').hidden = m !== 'people';
  $('#ex-opps').hidden = m !== 'opps';
  if (m === 'opps') renderOpps();
  if (anim && !calm()) $(m === 'opps' ? '#ex-opps' : '#ex-people').animate([{opacity: 0, transform: `translateX(${m === 'opps' ? 30 : -30}px)`}, {opacity: 1, transform: 'none'}], {duration: 340, easing: EASE});
}
let oppOpen = null;
function renderOppPanel() {
  const o = findOpp(oppOpen);
  if (!o) return;
  const a = byId(o.by), T = OTYPE[o.type] || OTYPE.intern, ap = S.applied[o.id];
  const facts = [['cal', o.when], ['pin', o.place], ['user', o.grades], ['group', `${o.spots} ${o.spots === 1 ? 'spot' : 'spots'}, ${o.applicants + (ap ? 1 : 0)} Tigers applied`], ['clock', dueText(o)]];
  $('#opp-panel').innerHTML = `<div class="dlg-head"><h2 id="opp-title">${esc(o.title)}</h2><button type="button" class="icon-btn" data-close aria-label="Close">${icon('close')}</button></div>
  <div class="dlg-body">
    <p class="okind">${T[0]}, ${esc(o.pay.toLowerCase())}</p>
    <p class="org" style="margin-top:8px">${esc(o.org)}</p>
    <p style="margin-top:10px">${esc(o.desc)}</p>
    <div class="ofacts">${facts.map(([i, t]) => `<p>${icon(i)}<span>${esc(t)}</span></p>`).join('')}</div>
    ${a ? `<h3>Posted by</h3><div class="list" style="margin-top:0">${rowHTML(a)}</div>` : ''}
    ${o.pending ? '<p class="wait">This post is waiting for a teacher to approve it.</p>' : ap ? `<p class="wait">${icon('check')}<span>You applied ${esc(ago(ap.at))}. ${a ? esc(a.first) + ' replies' : 'Replies come'} in your Inbox.</span></p>` : `<h3>Apply</h3>
      <div class="field"><label for="app-msg">Why you're interested</label><textarea id="app-msg" rows="4" maxlength="600" placeholder="A few sentences about you and why this caught your eye."></textarea><p class="hint" id="app-hint">Write at least two sentences.</p></div>
      <div class="field"><label for="app-file">Resume <span class="muted">(optional)</span></label><input type="file" id="app-file" accept=".pdf,.doc,.docx"></div>
      <label class="agree" for="app-share"><input type="checkbox" id="app-share" checked><span>Share my grade, sports and clubs${a ? ' with ' + esc(a.first) : ''}</span></label>`}
  </div>
  ${o.pending || ap ? '' : '<div class="dlg-foot"><span class="fine">Demo only</span><button type="button" class="btn dark big" id="app-send" disabled>Apply</button></div>'}`;
}
function openOpp(id) { oppOpen = id; renderOppPanel(); openDlg($('#d-opp')); }
function applyOpp() {
  const o = findOpp(oppOpen), a = byId(o.by), msg = ($('#app-msg')?.value || '').trim(), b = $('#app-send');
  if (msg.length < 40 || !b || b.disabled) return;
  b.disabled = true;
  b.innerHTML = '<span class="spin" aria-hidden="true"></span>Sending';
  setTimeout(() => {
    S.applied[o.id] = {at: Date.now(), msg, file: $('#app-file')?.files?.[0]?.name || ''};
    save();
    $('#opp-panel').innerHTML = `<div class="dlg-head"><h2 id="opp-title">${esc(o.title)}</h2><button type="button" class="icon-btn" data-close aria-label="Close">${icon('close')}</button></div>
    <div class="done-box"><svg class="tick" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="25"/><path d="m15 27 7 7 15-16"/></svg><h2 tabindex="-1" id="app-done-h">Application sent</h2><p>${a ? `${esc(a.first)} gets it by email and replies in your Inbox, usually ${esc(a.reply)}.` : 'You will hear back in your Inbox.'}</p><p class="fine">Demo only: nothing was actually sent.</p><div class="btns"><button type="button" class="btn dark" data-close>Done</button></div></div>`;
    $('#app-done-h').focus({preventScroll: true});
    const r = $('#opp-panel .tick').getBoundingClientRect();
    setTimeout(() => confetti(r.left + r.width / 2, r.top + r.height / 2), calm() ? 0 : 250);
    refreshOpps();
  }, calm() ? 0 : 700);
}
function toggleSave(id, el) {
  const o = findOpp(id), on = !S.saved.includes(id);
  if (on) S.saved.push(id); else S.saved.splice(S.saved.indexOf(id), 1);
  save();
  $$('[data-save]').forEach(b => { if (b.dataset.save === id) b.setAttribute('aria-pressed', String(on)); });
  if (on) burst(el);
  renderYouOpps();
  toast(on ? `Saved ${o ? o.title : 'it'}` : 'Removed from saved');
}
function openPostOpp() {
  const by = $('#op-by');
  if (!by.options.length) by.innerHTML = ALUMNI.map(a => `<option value="${esc(a.id)}">${esc(a.first)} ${esc(a.last)}, class of ${a.cls}</option>`).join('');
  ['op-title', 'op-org', 'op-when', 'op-desc'].forEach(id => { $('#' + id).value = ''; });
  $('#op-send').disabled = true;
  openDlg($('#d-oppost'));
}
function postOpp() {
  const v = id => $('#' + id).value.trim();
  if (v('op-title').length < 4 || v('op-org').length < 3 || v('op-desc').length < 30) return;
  const pending = S.tset.approve !== false;
  S.oppPosted.unshift({id: 'p' + Date.now().toString(36), by: v('op-by'), type: v('op-type'), title: v('op-title'), org: v('op-org'), place: v('op-org'), when: v('op-when') || 'Flexible', pay: v('op-pay'), grades: v('op-grades'), spots: 1, due: 0, at: Date.now(), applicants: 0, desc: v('op-desc'), pending});
  S.oppType = 'all';
  save();
  closeDlg($('#d-oppost'), () => { renderOpps(true); renderOppsHome(); toast(pending ? 'Posted. A teacher checks it before students see it.' : 'Posted. Students can see it now.'); });
}

/* ---------- v4: graduation ---------- */
function renderGradCard() {
  const yr = classOf(S.me.grade), senior = S.me.grade === 12;
  $('#gc-text').textContent = senior ? 'Graduating in June? Turn your account into an alum account in one tap. Your clubs, interests and chats come with you.' : `In June ${yr}, your account can turn into an alum account in one tap. Your clubs, interests and chats come with you.`;
  $('#gc-btn').textContent = senior ? 'Join now' : 'Preview';
}
function renderGrad() {
  const yr = classOf(S.me.grade);
  hang('grad', $('#g-hang'), [{name: 'Newton North'}, {name: 'Class of ' + yr}], {tallest: 260, region: $('#g-region')});
  $('#g-note').textContent = S.me.grade === 12 ? 'This is what you will see after graduation day.' : `Demo: this is what seniors see after graduation. ${S.me.first} is in ${S.me.grade}th grade, so this is a preview.`;
  if (!calm()) setTimeout(() => { if (cur.screen === 'grad') confetti(innerWidth / 2, innerHeight * .3); }, 900);
}
function startGradJoin() {
  const me = S.me;
  S.join = {...fresh().join, first: me.first, last: me.last, year: String(classOf(me.grade)), field: me.fields[0] || '', clubs: me.clubs.slice(), open: ['q', 'chat'], grad: true};
  S.joinFrom = 'you';
  go('join');
}

/* ---------- routing and transitions ---------- */
let cur = {screen: null, tab: null, alum: null};
let zTop = 10, scrTok = 0, tabTok = 0, pushOpen = false;
const screenOf = r => ['welcome', 'setup', 'join', 'teacher', 'grad'].includes(r) ? r : 'app';
function parse(h) {
  h = String(h || '').replace(/^#/, '');
  if (['welcome', 'setup', 'join', 'teacher', 'grad', ...TABS].includes(h)) return h;
  if (h.startsWith('alum-') && byId(h.slice(5))) return h;
  if (h.startsWith('chat-') && S.chats.some(c => c.id === h.slice(5) && c.status === 'open')) return h;
  return null;
}
function desc(r) {
  const s = screenOf(r);
  return {screen: s, tab: s === 'app' ? (TABS.includes(r) ? r : (S.lastTab || 'home')) : null, alum: r.startsWith('alum-') ? r.slice(5) : null, chat: r.startsWith('chat-') ? r.slice(5) : null};
}
function setHash(r) { try { if (location.hash.slice(1) !== r) location.replace('#' + r); } catch (e) {} }
function withoutAnim(fn) {
  const h = document.documentElement;
  h.classList.add('noanim');
  fn();
  h.getBoundingClientRect();
  requestAnimationFrame(() => requestAnimationFrame(() => h.classList.remove('noanim')));
}
function go(route, o = {}) {
  let r = parse(route) || (S.signed ? (S.role === 'teacher' ? 'teacher' : 'home') : 'welcome');
  if (r === 'teacher' && !(S.signed && S.role === 'teacher')) r = S.signed ? 'home' : 'welcome';
  if ((screenOf(r) === 'app' || r === 'setup' || r === 'grad') && !(S.signed && S.role !== 'teacher')) r = S.signed ? 'teacher' : 'welcome';
  const run = () => {
    const nx = desc(r), pv = cur, inst = !!o.instant || calm();
    if (nx.screen === 'setup') renderSetup();
    if (nx.screen === 'join') renderJoin();
    if (nx.screen === 'teacher') renderTeacher();
    if (nx.screen === 'grad') renderGrad();
    if (nx.screen === 'app' && (pv.screen !== 'app' || nx.tab !== pv.tab)) renderView(nx.tab);
    if (nx.screen !== pv.screen) swapScreen(pv.screen, nx.screen, o.dir || 1, inst);
    if (nx.screen === 'app') {
      const entering = pv.screen !== 'app';
      if (entering || nx.tab !== pv.tab) swapTab(entering ? null : pv.tab, nx.tab, inst || entering);
      const want = nx.alum ? 'alum' : nx.chat ? 'chat' : null, fast = inst || entering;
      if (nx.alum) openAlum(nx.alum, nx.tab, fast);
      if (nx.chat) openChat(nx.chat, nx.tab);
      ['alum', 'chat'].forEach(k => {
        if (k === want || !PUSH[k]) return;
        if (want) setTimeout(() => { if (!cur[k]) closePush(k, true); }, fast ? 0 : 470);
        else closePush(k, fast);
      });
      setIndicators(nx.tab);
      if (nx.tab === 'home') requestAnimationFrame(railEdges);
    }
    cur = nx;
    S.route = r;
    syncBar();
    if (nx.screen === 'welcome') requestAnimationFrame(Scroll.sync);
    if (nx.screen === 'app' && !nx.alum && !nx.chat) S.lastTab = nx.tab;
    if (nx.screen === 'app' && nx.tab === 'requests' && !nx.alum && !nx.chat) S.unread = false;
    updateDots();
    save();
    setHash(r);
  };
  o.instant ? withoutAnim(run) : run();
}
function swapScreen(from, to, dir, inst) {
  const tok = ++scrTok, b = $('#s-' + to), a = from ? $('#s-' + from) : null;
  $$('.screen').forEach(s => { if (s !== a && s !== b) { s.getAnimations().forEach(x => x.cancel()); s.classList.remove('on'); } });
  b.getAnimations().forEach(x => x.cancel());
  b.classList.add('on');
  b.style.zIndex = ++zTop;
  if (!a) return;
  a.getAnimations().forEach(x => x.cancel());
  if (inst) { a.classList.remove('on'); return; }
  b.animate([{opacity: 0, transform: `translateX(${dir * 44}px)`}, {opacity: 1, transform: 'none'}], {duration: 460, easing: EASE});
  const an = a.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: `translateX(${-dir * 44}px)`}], {duration: 300, easing: EXIT, fill: 'forwards'});
  an.onfinish = () => { if (tok === scrTok) a.classList.remove('on'); an.cancel(); };
}
function swapTab(from, to, inst) {
  const tok = ++tabTok, b = $('#v-' + to), a = from && from !== to ? $('#v-' + from) : null;
  TABS.forEach(t => { const v = $('#v-' + t); if (v !== a && v !== b) { v.getAnimations().forEach(x => x.cancel()); v.classList.remove('on', 'under'); v.style.zIndex = ''; } });
  b.getAnimations().forEach(x => x.cancel());
  b.classList.remove('under');
  b.classList.add('on');
  if (to === 'home' && a) WALL.home?.gust(1.4 * (TABS.indexOf(from) > 0 ? -1 : 1));
  if (!a) { if (!inst) stagger(b, 0); return; }
  a.getAnimations().forEach(x => x.cancel());
  a.classList.remove('under');
  if (inst) { a.classList.remove('on'); return; }
  const d = TABS.indexOf(to) > TABS.indexOf(from) ? 1 : -1;
  b.style.zIndex = 2; a.style.zIndex = 1;
  b.animate([{opacity: 0, transform: `translateX(${d * 72}px) scale(.985)`}, {opacity: 1, transform: 'none'}], {duration: 560, easing: EASE_OUT});
  const an = a.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: `translateX(${-d * 56}px) scale(.97)`}], {duration: 280, easing: EXIT, fill: 'forwards'});
  an.onfinish = () => { if (tok === tabTok) { a.classList.remove('on'); a.style.zIndex = ''; b.style.zIndex = ''; } an.cancel(); };
  stagger(b, d);
}
/* each section of the new tab rises in, one after another */
const EASE_OUT = 'cubic-bezier(.22,1,.36,1)';
function stagger(v, d) {
  if (calm() || document.documentElement.classList.contains('noanim')) return;
  const items = [...$$('.hh-copy > *', v), ...$$(':scope > .wrap > *', v)].filter(el => { const r = el.getBoundingClientRect(); return r.height && r.top < innerHeight && r.bottom > 0; }).slice(0, 9);
  items.forEach((el, i) => el.animate([{opacity: 0, transform: `translate(${d * 28}px, 18px)`}, {opacity: 1, transform: 'none'}], {duration: 620, delay: 60 + i * 55, easing: EASE_OUT, fill: 'backwards'}));
}

function dealIn() {
  if (calm()) return;
  const rail = $('#rail');
  $$('.yb', rail).forEach((c, i) => { c.style.animationDelay = (160 + i * 70) + 'ms'; });
  rail.classList.add('deal');
  setTimeout(() => { rail.classList.remove('deal'); $$('.yb', rail).forEach(c => { c.style.animationDelay = ''; }); }, 1600);
}
function toast(msg) {
  const t = $('#toast');
  ($('dialog[open]') || document.body).appendChild(t);
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('on'), 2400);
}

/* ---------- dialogs ---------- */
const wide = () => matchMedia('(min-width: 720px)').matches;
function openDlg(d) {
  if (d.open) return;
  try { d.showModal(); } catch (e) { d.setAttribute('open', ''); }
  const p = $('.panel', d), s = $('.scrim', d);
  if (!calm()) {
    s.animate([{opacity: 0}, {opacity: 1}], {duration: 260, easing: 'ease-out'});
    p.animate(wide() ? [{opacity: 0, transform: 'translateY(14px) scale(.97)'}, {opacity: 1, transform: 'none'}] : [{transform: 'translateY(100%)'}, {transform: 'none'}], {duration: wide() ? 280 : 420, easing: EASE});
  }
  const f = $('[autofocus]', d) || $('.dlg-head .icon-btn', d);
  f?.focus({preventScroll: true});
}
function closeDlg(d, then) {
  if (!d.open || d._closing) return;
  d._closing = true;
  const p = $('.panel', d), s = $('.scrim', d);
  const done = () => { d._closing = false; try { d.close(); } catch (e) { d.removeAttribute('open'); } p.getAnimations().forEach(x => x.cancel()); s.getAnimations().forEach(x => x.cancel()); then?.(); };
  if (calm()) return done();
  s.animate([{opacity: 1}, {opacity: 0}], {duration: 220, fill: 'forwards'});
  p.animate(wide() ? [{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'translateY(10px) scale(.98)'}] : [{transform: 'none'}, {transform: 'translateY(100%)'}], {duration: 250, easing: EXIT, fill: 'forwards'}).onfinish = done;
}
function confirmDlg(title, text, ok, onOk) {
  const d = $('#d-confirm');
  $('#c-title').textContent = title;
  $('#c-text').textContent = text;
  $('#c-ok').textContent = ok;
  d._ok = onOk;
  openDlg(d);
}

/* ---------- ask flow ---------- */
let ask = null;
function starter() {
  const a = byId(ask.id), me = S.me, sh = shared(a);
  const intro = `Hi ${a.first}! I'm ${me.first}, a ${GRADES[me.grade] || 'student'} at Newton North${sh.length ? ', and ' + PHRASE[sh[0]] : ''}.`;
  const t = lcTopic(ask.topic || a.ask[0] || 'your path');
  const when = ask.times.length ? ` I'm usually free ${ask.times.map(x => x.toLowerCase()).join(' or ')}.` : '';
  return intro + ({
    q: ` I saw you're open to questions about ${t}. What do you wish you'd known about it when you were in high school?`,
    call: ` Would you have 15 minutes for a call about ${t}?${when} Thank you!`,
    club: ` Would you be up for talking to our club about ${t}? Even 20 minutes on video would be great.`,
    shadow: ` I'm really interested in ${t}. Would it be possible to shadow you for part of a day sometime?`
  })[ask.type];
}
function openAsk(id, topic) {
  const a = byId(id);
  if (!a) return;
  ask = {id, type: a.open.find(o => o !== 'chat') || 'q', topic: topic || '', times: [], msg: ''};
  const F = esc(a.first);
  $('#ask-panel').innerHTML = `<div class="dlg-head">${av(a, 'sm')}<h2 id="ask-title">Ask ${F}</h2><button type="button" class="icon-btn" data-close aria-label="Close">${icon('close')}</button></div>
  <div class="dlg-body" id="ask-form">
    <fieldset><legend>What kind of help?</legend><div class="opts">${a.open.filter(o => o !== 'chat').map(o => `<label class="opt" for="ask-type-${o}"><input type="radio" name="ask-type" id="ask-type-${o}" value="${o}"><span class="oi">${icon(OPEN[o].icon)}</span><span><b>${OPEN[o].label}</b><small>${OPEN[o].desc}</small></span></label>`).join('')}</div></fieldset>
    <h3 id="ask-topic-l">Topic</h3><div class="chips" role="group" aria-labelledby="ask-topic-l">${a.ask.map(t => chipBtn('data-topic', t, t)).join('')}</div>
    <div id="ask-times"><h3 id="ask-times-l">When are you free?</h3><div class="chips" role="group" aria-labelledby="ask-times-l">${TIMES.map(t => chipBtn('data-time', t, t)).join('')}</div></div>
    <div class="lab-row"><label for="ask-msg">Your message</label><button type="button" class="link" id="ask-starter">Use starter</button></div>
    <textarea id="ask-msg" rows="5" maxlength="600" placeholder="Say who you are and what you'd like to know."></textarea>
    <p class="hint" id="ask-hint">Write at least a sentence.</p>
    <p class="fine">${F} gets this by email. Your phone number and personal email stay private, and your teacher sponsor can see requests.</p>
  </div>
  <div class="dlg-foot" id="ask-foot"><span class="fine">Usually replies ${esc(a.reply)}</span><button type="button" class="btn dark big" id="ask-send" disabled>Send to ${F}</button></div>
  <div class="done-box" id="ask-done" hidden>
    <svg class="tick" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="25"/><path d="m15 27 7 7 15-16"/></svg>
    <h2 tabindex="-1" id="ask-done-h">Sent to ${F}</h2>
    <p>${F} usually replies ${esc(a.reply)}. You'll get the answer at your school email, and in your Inbox.</p>
    <p class="fine">Demo only: nothing was actually sent.</p>
    <button type="button" class="btn ghost" id="ask-mail-btn" aria-expanded="false">See email</button>
    <div id="ask-mail-wrap" style="width:100%" hidden></div>
    <div class="btns"><button type="button" class="btn dark" id="ask-see">My requests</button><button type="button" class="btn ghost" data-close>Done</button></div>
  </div>`;
  $('#ask-type-' + ask.type).checked = true;
  syncAsk();
  openDlg($('#d-ask'));
}
/* the same check the app uses: who to call, when somebody types that they could get hurt */
let heed = () => {};
import('../app/js/care.js').then(({sounds, care}) => {
  const c = care(true);
  heed = (field, t) => { let e = field.parentElement.querySelector('[data-care]'); const on = sounds(t); if (on && !e) { const f = field.closest('.composer'); f ? f.insertAdjacentHTML('afterbegin', c.typing) : field.insertAdjacentHTML('afterend', c.typing); e = field.parentElement.querySelector('[data-care]'); } if (e && e.hidden === on) { e.hidden = !on; if (on) e.scrollIntoView({block: 'nearest', behavior: calm() ? 'auto' : 'smooth'}); } };
}).catch(() => {});
function syncAsk() {
  const box = $('#ask-panel');
  $$('.opt', box).forEach(l => l.classList.toggle('sel', !!$('input', l)?.checked));
  pressed(box, 'data-topic', v => v === ask.topic);
  pressed(box, 'data-time', v => ask.times.includes(v));
  $('#ask-times').hidden = ask.type !== 'call';
  const n = ask.msg.trim().length;
  $('#ask-send').disabled = n < 15;
  $('#ask-hint').textContent = n < 15 ? 'Write at least a sentence.' : `${n} characters. Looks good.`;
}
function sendAsk() {
  const btn = $('#ask-send');
  if (btn.disabled) return;
  const a = byId(ask.id);
  btn.disabled = true;
  btn.innerHTML = '<span class="spin" aria-hidden="true"></span>Sending';
  setTimeout(() => {
    const r = {id: 'r' + Date.now().toString(36), to: a.id, type: ask.type, topic: ask.topic, msg: ask.msg.trim(), times: ask.times.slice(), status: 'sent', at: Date.now(), fresh: true};
    S.reqs.unshift(r);
    $('#ask-mail-wrap').innerHTML = mailHTML(a, r);
    S.reqTab = 'open';
    save();
    $('#ask-form').hidden = true;
    $('#ask-foot').hidden = true;
    $('#ask-done').hidden = false;
    $('#ask-done-h').focus({preventScroll: true});
    const tk = $('#ask-done .tick').getBoundingClientRect();
    setTimeout(() => confetti(tk.left + tk.width / 2, tk.top + tk.height / 2), calm() ? 0 : 250);
    if (cur.tab === 'requests') renderReqs();
    setTimeout(() => {
      const x = S.reqs.find(q => q.id === r.id);
      if (x && x.status === 'sent') { x.status = 'seen'; x.just = true; save(); if (cur.tab === 'requests' && !cur.alum) renderReqs(); }
    }, 6000);
  }, calm() ? 0 : 700);
}

/* ---------- filters ---------- */
const toggle = (arr, v) => { const i = arr.indexOf(v); i < 0 ? arr.push(v) : arr.splice(i, 1); };
function renderFilters() {
  pressed($('#f-era'), 'data-era', v => v === S.f.era);
  pressed($('#f-open'), 'data-fopen', v => S.f.open.includes(v));
  pressed($('#f-clubs'), 'data-fclub', v => S.f.clubs.includes(v));
}

/* ---------- alumni sign-up ---------- */
function nowLine(j) {
  const w = j.where.trim(), t = j.what.trim();
  if (w && t) return ['college', 'work'].includes(j.status) ? `${t} at ${w}` : `${t}, ${w}`;
  return t || w;
}
function renderJoinLabels() {
  const L = WHERE[S.join.status] || WHERE.college;
  $('#j-where-l').textContent = L[0]; $('#j-where').placeholder = L[1];
  $('#j-what-l').textContent = L[2]; $('#j-what').placeholder = L[3];
}
function renderTags() {
  $('#j-tags').innerHTML = S.join.tags.map((t, i) => `<button type="button" class="chip on" data-rmtag="${i}" aria-label="Remove ${esc(t)}">${esc(t)}${icon('close')}</button>`).join('');
  $('#j-sugg').innerHTML = S.join.tags.length >= 5 ? '' : SUGG.filter(s => !S.join.tags.includes(s)).map(s => `<button type="button" class="chip" data-sugg="${esc(s)}">${icon('plus')}${esc(s)}</button>`).join('');
}
function addTag(t) {
  t = String(t || '').trim().replace(/\s+/g, ' ');
  if (!t || S.join.tags.length >= 5) return;
  t = t.charAt(0).toUpperCase() + t.slice(1);
  if (!S.join.tags.some(x => x.toLowerCase() === t.toLowerCase())) S.join.tags.push(t);
  renderTags(); renderPreview(); save();
}
function renderPreview() {
  const j = S.join, nm = (j.first.trim() + ' ' + j.last.trim()).trim(), nl = nowLine(j);
  const a = {first: j.first.trim() || '?', last: j.last.trim(), tone: 0};
  $('#j-card').innerHTML = `<div class="yb">${av(a, 'xl')}
    <span class="yb-name${nm ? '' : ' ph'}">${esc(nm || 'Your name')} ${patch(+j.year || 0)}</span>
    <span class="yb-now${nl ? '' : ' ph'}">${esc(nl || 'What you do now')}</span>
    ${j.clubs.length ? `<span class="yb-tags">${esc(j.clubs.join(', '))}</span>` : ''}
    ${j.tags.length ? `<span class="pv"><b>Ask about</b>${esc(j.tags.join(', '))}</span>` : ''}
    ${j.open.length ? `<span class="pv"><b>Open to</b>${esc(j.open.map(o => OPEN[o].short).join(', '))}</span>` : ''}
    ${j.note.trim() ? `<span class="pv">${esc(j.note.trim())}</span>` : ''}
  </div>`;
}
function setErr(id, msg) {
  const el = $('#' + id), e = $('#' + id + '-err');
  if (e) { e.textContent = msg || ''; e.hidden = !msg; }
  if (el) msg ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid');
}
function validStep(n) {
  const j = S.join, errs = [];
  if (n === 0) {
    if (!j.first.trim()) errs.push(['j-first', 'Add your first name.']);
    if (!j.year) errs.push(['j-year', 'Pick the year you graduated.']);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(j.email.trim())) errs.push(['j-email', 'Enter an email like name@example.com.']);
  }
  if (n === 1) {
    if (!j.where.trim() && !j.what.trim()) errs.push(['j-where', 'Add where you are or what you do.']);
    if (!j.field) errs.push(['j-field', 'Pick the closest field.']);
  }
  if (n === 3 && !j.open.length) errs.push(['j-open', 'Pick at least one way to help.']);
  errs.forEach(([id, m]) => setErr(id, m));
  if (errs.length) { const id = errs[0][0]; (id === 'j-open' ? $('#j-open input') : $('#' + id))?.focus(); }
  return !errs.length;
}
function showStep(n, dir) {
  const done = n < 0;
  $('#jform').hidden = done;
  $('#j-done').hidden = !done;
  if (done) $('#j-done .lede').textContent = S.join.grad ? "You're officially a Northbound alum. A teacher checks your profile, then future Tigers can find you." : S.join.notify === 'weekly' ? 'Your profile goes live after a teacher checks it. Then you get one summary email a week with student requests.' : 'Your profile goes live after a teacher checks it. Then you get an email each time a student sends you a request.';
  $('#j-foot').hidden = done;
  if (!done) $$('.jstep').forEach(s => {
    const on = +s.dataset.step === n;
    if (s.hidden === on) {
      s.hidden = !on;
      if (on && dir && !calm()) s.animate([{opacity: 0, transform: `translateX(${dir * 32}px)`}, {opacity: 1, transform: 'none'}], {duration: 380, easing: EASE});
    }
  });
  $('#j-bar').style.width = (done ? 100 : (n + 1) * 25) + '%';
  $('#j-prog').setAttribute('aria-valuenow', done ? 4 : n + 1);
  $('#j-step').textContent = done ? 'Done' : `Step ${n + 1} of 4`;
  $('#j-back').style.visibility = n > 0 ? 'visible' : 'hidden';
  $('#j-next').textContent = n === 3 ? 'Submit' : 'Next';
  if (dir) $('#j-scroll').scrollTop = 0;
}
function renderJoin() {
  const j = S.join;
  [['j-first', 'first'], ['j-last', 'last'], ['j-year', 'year'], ['j-email', 'email'], ['j-where', 'where'], ['j-what', 'what'], ['j-field', 'field'], ['j-note', 'note']].forEach(([id, k]) => { const el = $('#' + id); if (el.value !== j[k]) el.value = j[k]; });
  $$('#j-status input').forEach(i => { i.checked = i.value === j.status; i.closest('.chip').classList.toggle('on', i.checked); });
  renderJoinLabels();
  pressed($('#j-clubs'), 'data-jclub', v => j.clubs.includes(v));
  renderTags();
  $$('#j-open input').forEach(i => { i.checked = j.open.includes(i.value); i.closest('.opt').classList.toggle('sel', i.checked); });
  $$('#j-cap input').forEach(i => { i.checked = i.value === j.cap; i.closest('.chip').classList.toggle('on', i.checked); });
  $$('#j-notify input').forEach(i => { i.checked = i.value === j.notify; i.closest('.chip').classList.toggle('on', i.checked); });
  $('#j-note-n').textContent = `${j.note.length} of 220 characters`;
  if (j.year && !$(`#j-year option[value="${j.year}"]`)) $('#j-year').options[0].insertAdjacentHTML('afterend', `<option value="${esc(j.year)}">${esc(j.year)}</option>`);
  $('#j-year').value = j.year;
  $('#j-h0').textContent = j.grad ? 'Welcome, alum' : 'Who are you?';
  $('#j-lede0').textContent = j.grad ? 'We brought over your name, class, sports and clubs. Add a personal email, then check the rest.' : 'It takes about two minutes. Students see your name and class, never your email.';
  $('#j-email-hint').textContent = j.grad ? 'Use a personal email. School accounts usually close after graduation.' : 'Student requests come here. You reply only if you want to.';
  showStep(j.done ? -1 : j.step, 0);
  renderPreview();
}
function submitJoin() {
  const j = S.join, yr = +j.year;
  const id = 'new-' + (norm(j.first + ' ' + j.last).replace(/ /g, '-') || 'alum') + '-' + Date.now().toString(36).slice(-4);
  const a = {id, first: j.first.trim(), last: j.last.trim(), cls: yr, status: j.status, now: nowLine(j) || STATUS[j.status], sub: STATUS[j.status], field: j.field || 'business', clubs: j.clubs.slice(), ask: j.tags.length ? j.tags.slice() : ['College applications'], open: j.open.slice(), reply: 'within a day', answered: 0, tone: Math.floor(Math.random() * 6), note: j.note.trim(), isNew: true,
    path: [[`${yr - 4}–${yr}`, 'Newton North', j.clubs.join(', ') || 'Graduated'], ['Now', j.where.trim() || STATUS[j.status], j.what.trim() || STATUS[j.status]]]};
  S.extra = S.extra.filter(x => x.id !== j.newId);
  S.extra.unshift(a);
  j.done = true;
  j.newId = id;
  save();
  showStep(-1, 1);
  $('#j-done-h').focus({preventScroll: true});
  const jt = $('#j-done .tick').getBoundingClientRect();
  setTimeout(() => confetti(jt.left + jt.width / 2, jt.top + jt.height / 2), calm() ? 0 : 250);
}
const leaveJoin = () => {
  const back = S.joinFrom && S.joinFrom !== 'join' ? S.joinFrom : (S.signed ? 'you' : 'welcome');
  go(back, {dir: -1});
};

/* ---------- sign in ---------- */
function signIn(role) {
  const b = $('#signin');
  if (b.disabled) return;
  b.disabled = true;
  $('#signin-l').textContent = 'Signing in';
  b.insertAdjacentHTML('afterbegin', '<span class="spin" aria-hidden="true"></span>');
  setTimeout(() => {
    S.signed = true;
    S.role = role === 'teacher' ? 'teacher' : 'student';
    b.disabled = false;
    $('.spin', b)?.remove();
    $('#signin-l').textContent = 'Sign in';
    go(S.role === 'teacher' ? 'teacher' : (S.me.setupDone ? 'home' : 'setup'));
  }, calm() ? 0 : 650);
}
function applySet() {
  const h = document.documentElement;
  h.style.fontSize = S.set.large ? '112.5%' : '';
  h.classList.toggle('calm', !!S.set.calm);
  Scroll.sync();
  syncBar();
  Object.values(WALL).forEach(w => w.gust(.01));
}
function resetDemo() {
  try { localStorage.removeItem(KEY); } catch (e) {}
  window.Ad?.forget();
  S = fresh();
  applySet();
  closePush('alum', true);
  closePush('chat', true);
  go('welcome', {dir: -1});
}

/* ---------- init ---------- */
function buildStatic() {
  $$('i[data-ic]').forEach(i => { i.outerHTML = icon(i.dataset.ic); });
  $('#su-clubs').innerHTML = CLUBS.map(([c]) => chipBtn('data-club', c, c)).join('');
  $('#su-fields').innerHTML = FIELDS.map(f => chipBtn('data-fieldpick', f.id, f.label)).join('');
  $('#su-grade').innerHTML = [9, 10, 11, 12].map(g => chipBtn('data-grade', g, g + 'th', false)).join('');
  $('#topics').innerHTML = TOPICS.map(([l, q]) => `<button type="button" class="chip" data-q="${esc(q)}">${esc(l)}</button>`).join('');
  $('#fieldchips').innerHTML = [['all', 'All'], ...FIELDS.map(f => [f.id, f.label])].map(([id, l]) => chipBtn('data-field', id, l, false)).join('');
  $('#f-era').innerHTML = ERAS.map(([id, l]) => chipBtn('data-era', id, l)).join('');
  $('#f-open').innerHTML = Object.entries(OPEN).map(([k, o]) => chipBtn('data-fopen', k, o.label)).join('');
  $('#f-clubs').innerHTML = CLUBS.map(([c]) => chipBtn('data-fclub', c, c)).join('');
  const y = new Date().getFullYear();
  $('#j-year').insertAdjacentHTML('beforeend', Array.from({length: y - 1969}, (_, i) => `<option value="${y - i}">${y - i}</option>`).join(''));
  $('#j-field').insertAdjacentHTML('beforeend', FIELDS.map(f => `<option value="${f.id}">${esc(f.label)}</option>`).join(''));
  $('#j-status').innerHTML = Object.entries(STATUS).map(([k, l]) => `<label class="chip" for="j-st-${k}"><input type="radio" name="j-status" id="j-st-${k}" value="${k}">${esc(l)}</label>`).join('');
  $('#j-clubs').innerHTML = CLUBS.map(([c]) => chipBtn('data-jclub', c, c)).join('');
  $('#j-open').innerHTML = Object.entries(OPEN).map(([k, o]) => `<label class="opt" for="j-open-${k}"><input type="checkbox" id="j-open-${k}" value="${k}"><span class="oi">${icon(o.icon)}</span><span><b>${o.join}</b><small>${o.jdesc}</small></span></label>`).join('');
  $('#j-notify').innerHTML = NOTIFY.map(([v, l]) => `<label class="chip" for="j-nt-${v}"><input type="radio" name="j-notify" id="j-nt-${v}" value="${v}">${esc(l)}</label>`).join('');
  $('#post-topic').innerHTML = QA_TOPICS.map(t => `<option value="${esc(t)}">${esc(t)}</option>`).join('');
  $('#j-cap').innerHTML = CAPS.map(([v, l]) => `<label class="chip" for="j-cap-${v}"><input type="radio" name="j-cap" id="j-cap-${v}" value="${v}">${esc(l)}</label>`).join('');
}
function buildV4() {
  $('#otype').innerHTML = OTYPES.map(([id, l]) => chipBtn('data-otype', id, l, false)).join('');
  $('#op-type').innerHTML = Object.entries(OTYPE).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('');
}
/* ---------- pennant walls ---------- */
const WALL = {};
function hang(key, host, items, opt = {}) {
  if (!host) return null;
  let w = WALL[key];
  if (!w) {
    const el = document.createElement('div');
    el.className = 'felt';
    host.append(el);
    const card = document.createElement('div');
    card.className = 'tagcard';
    card.hidden = true;
    el.append(card);
    w = FeltWall.make(el, {calm, onPick: openCollege, onHover: (n, b) => tagCard(card, n, b, opt.who), ...opt});
    w.el = el;
    WALL[key] = w;
  } else if (w.el.parentNode !== host) host.append(w.el);
  w.set(items);
  if (opt.keys) {
    if (!w.list) {
      w.list = host.appendChild(Object.assign(document.createElement('ul'), {className: 'sr-list'}));
      w.list.addEventListener('focusin', e => w.focus(e.target.dataset.college));
      w.list.addEventListener('focusout', () => w.focus(null));
    }
    w.list.innerHTML = items.map(i => `<li><button type="button" data-college="${esc(i.name)}">${esc(i.name)}, ${tigers(colAlumni(i.name).length)}</button></li>`).join('');
  }
  return w;
}
/* who went there, next to the pennant you point at */
function tagCard(card, name, b, who) {
  const al = !name ? [] : who ? who(name) : colAlumni(name);
  card.hidden = !name;
  if (!name) return;
  const more = al.length - 3;
  card.innerHTML = who ? `<p><b>${esc(name.split(':')[1])}</b><span>${al.slice(0, 3).map(a => esc(a.first)).join(', ')}${more > 0 ? ` and ${more} more` : ''}</span></p>` : name === 'Newton North' ? `<p><b>Newton North</b><span>Where all ${al.length} of them started</span></p>` : al.length ? al.slice(0, 3).map(a => `${av(a, 'sm')}<p><b>${esc(a.first)} ${esc(a.last)} ${patch(a.cls)}</b><span>${esc(a.now)}</span></p>`).join('') : `<p><b>${esc(name)}</b><span>No Tigers yet</span></p>`;
  const w = card.offsetWidth, h = card.offsetHeight, below = b.y + b.h + 10 + h < b.H;
  card.style.transform = `translate(${Math.round(Math.max(12, Math.min(b.W - w - 12, b.x + 14)))}px, ${Math.round(below ? b.y + b.h + 10 : b.y - h - 10)}px)`;
}
function hangHome() {
  const mine = S.myColleges, rest = places().filter(n => !mine.includes(n));
  hang('home', $('#home-wall'), [...mine.map(name => ({name, big: 1.18})), ...rest.map(name => ({name, big: 1}))], {region: $('#home-region'), limit: w => w < 600 ? 9 : w < 900 ? 18 : 99, tallest: 96, keys: true});
}
function hangProfile(a) {
  const stops = a.path.map((p, i) => pathName(a, i)).filter((n, i) => !i || FeltWall.names.includes(n));
  if (a.path.some(p => /ROTC/.test(p[2]))) stops.push('Army ROTC');
  hang('profile', $('#p-wall'), [...new Set(stops)].map(name => ({name})), {region: () => $('#p-hang'), tallest: 128, pad: w => w < 500 ? 16 : 24})?.replay();
}

/* ---------- landing page ---------- */
const clock = () => new Date().toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'}).replace(/ [AP]M/, '');
const PHONE = [
  () => `<div class="ps orange"><p class="ps-bar">${clock()}</p><h3>What are you into?</h3><p class="ps-chips">${['Soccer', 'DECA', 'Robotics', 'Debate', 'Business', 'Nursing', 'Boston College', 'Theater'].map((t, i) => `<span class="chip" aria-pressed="${[0, 1, 4, 6].includes(i)}">${t}</span>`).join('')}</p><p class="ps-foot"><span class="btn dark">Show alumni</span></p></div>`,
  () => `<div class="ps"><p class="ps-bar">${clock()}</p><h3>Did what you do</h3>${[['maya-okafor', 'Soccer, DECA'], ['emily-chen', 'DECA'], ['isabella-rossi', 'DECA'], ['kwame-asante', 'Soccer']].map(([id, w]) => { const a = byId(id); return `<p class="ps-row">${av(a)}<span><b>${esc(a.first)} ${esc(a.last)} ${patch(a.cls)}</b>${esc(a.now)}<i>You too: ${w}</i></span></p>`; }).join('')}</div>`,
  () => { const a = byId('priya-nair'); return `<div class="ps"><p class="ps-bar">${clock()}</p><p class="ps-row ps-who">${av(a)}<span><b>${esc(a.first)} ${esc(a.last)} ${patch(a.cls)}</b>${esc(a.now)}</span></p><div class="ps-chat"><p class="ps-bub mine">Could we talk about direct-admit nursing? I'm figuring out where to apply.</p><p class="ps-bub">Of course! I was so lost on this junior year. Thursday work?</p><p class="ps-bub mine">Yes, thank you!</p><p class="ps-call"><b>Thursday, 4:30 PM</b>15-minute call</p></div><p class="ps-foot ps-say">Message ${esc(a.first)}</p></div>`; }
];
function pickFace(id, btn) {
  const a = byId(id), big = $('#book-big'), was = btn && $('img', btn).getBoundingClientRect();
  $$('#book-grid [data-face]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.face === id)));
  big.innerHTML = `${av(a, 'hero')}<div><h3>${esc(a.first)} ${esc(a.last)} ${patch(a.cls)}</h3><p class="bb-now">${esc(a.now)}</p><p class="bb-note">${esc(a.note)}</p><button type="button" class="btn dark" data-signin>Ask ${esc(a.first)}</button></div>`;
  if (!was || calm()) return;
  const im = $('.av img', big), r = im.getBoundingClientRect();
  im.animate([{transformOrigin: '0 0', transform: `translate(${was.left - r.left}px,${was.top - r.top}px) scale(${was.width / r.width})`, zIndex: 5}, {transformOrigin: '0 0', transform: 'none', zIndex: 5}], {duration: 460, easing: EASE});
  if (r.top < 60) toPart('lp-book');
}
const toPart = id => { const land = $('#s-welcome'); land.scrollTo({top: $('#' + id).getBoundingClientRect().top - land.getBoundingClientRect().top + land.scrollTop - 64, behavior: calm() ? 'auto' : 'smooth'}); };
function buildLanding() {
  const land = $('#s-welcome'), A = ALUMNI, yrs = A.map(a => a.cls);
  $('#p-n').textContent = A.length;
  $('#p-y').textContent = Math.min(...yrs) + ' to ' + Math.max(...yrs);
  hang('land', $('#hero-wall'), ['Newton North', ...places()].map(name => ({name, big: name === 'Newton North' ? 1.3 : 1})), {region: $('#hero-region'), limit: w => w < 600 ? 12 : 99, tallest: 150, keys: true});
  $('#book-grid').innerHTML = A.map(a => `<button type="button" data-face="${a.id}" aria-label="${esc(a.first)} ${esc(a.last)}" aria-pressed="false">${av(a, 'fit')}<span>${esc(a.first)} ${esc(a.last)}</span></button>`).join('');
  pickFace('maya-okafor');
  $('#book-grid').addEventListener('click', e => { const b = e.target.closest('[data-face]'); if (b) pickFace(b.dataset.face, b); });
  $('#phone').innerHTML = PHONE.map(f => f()).join('');
  /* one pennant per path, as long as the number of Tigers on it */
  const txt = a => (a.now + ' ' + a.sub).toLowerCase(), did = re => A.filter(a => a.path.some(p => re.test(p.join(' '))));
  const rows = [['Working', A.filter(a => a.status === 'work')], ['Four-year college', A.filter(a => a.status === 'college' && !/community college/.test(txt(a)))], ['Community college', did(/community college/i)], ['Trades', A.filter(a => a.status === 'trade')], ['ROTC', did(/ROTC/)], ['Gap year', did(/gap year/i)]];
  const top = Math.max(...rows.map(r => r[1].length));
  $('#paths').innerHTML = rows.map(([l, n]) => `<div class="path-row"><span>${l}</span><p><i style="--w:${(n.length / top).toFixed(3)}"></i><b>${n.length}</b></p></div>`).join('');
  const bars = rows.map(([l, n]) => `bar:${l}:${Math.max(1, Math.round(15 * n.length / top))}`);
  hang('paths', $('#paths-wall'), bars.map(name => ({name})), {region: $('#paths'), shade: [0, 0, 0, .3], firm: 3.4, onPick: undefined, who: name => rows.find(r => r[0] === name.split(':')[1])[1],
    layout: () => { const box = $('#paths').getBoundingClientRect(); return $$('#paths i').map(i => { const r = i.getBoundingClientRect(); return {x: r.left - box.left, y: r.top - box.top, L: r.width, H: r.height, rot: 0}; }); }});
  $('#paths').classList.toggle('felted', !WALL.paths.flat);
  /* approve or decline, right on the page */
  $('#wait-cards').innerHTML = PENDING.map(a => `<div class="wc">${av(a, 'fit')}<p><b>${esc(a.first)} ${esc(a.last)} ${patch(a.cls)}</b><span>${esc(a.now)}</span></p><p class="btns"><button type="button" class="btn dark" data-try="Approved">Approve</button><button type="button" class="btn light" data-try="Declined">Decline</button></p></div>`).join('');
  $('#wait-cards').addEventListener('click', e => {
    const b = e.target.closest('[data-try]');
    if (!b) return;
    const c = b.closest('.wc'), box = $('.btns', c);
    if (b.dataset.try === 'Undo') { c.classList.remove('no', 'yes'); box.innerHTML = '<button type="button" class="btn dark" data-try="Approved">Approve</button><button type="button" class="btn light" data-try="Declined">Decline</button>'; return; }
    c.classList.add(b.dataset.try === 'Approved' ? 'yes' : 'no');
    box.innerHTML = `<span class="stamp">${b.dataset.try}</span><button type="button" class="btn text" data-try="Undo">Undo</button>`;
  });
  land.addEventListener('click', e => {
    if (e.target.closest('[data-signin]')) openSignin();
    const b = e.target.closest('[data-lp]');
    if (b) toPart(b.dataset.lp);
  });
  Scroll.setup({root: land, page: $('#land'), wall: WALL.land, chart: WALL.paths, rows: $('#paths'), bars, calm});
  let y = 0;
  land.addEventListener('scroll', () => {
    const d = land.scrollTop - y, past = land.scrollTop > $('#lp-top').offsetHeight - 70;
    y = land.scrollTop;
    if (Math.abs(d) > 4) WALL.land.gust(d * .006);
    if ($('#gnav').classList.toggle('past', past) !== land._past) { land._past = past; syncBar(); }
  }, {passive: true});
  addEventListener('resize', () => { if (cur.tab) setIndicators(cur.tab); });
}
/* the phone's own status bar takes the color of the screen under it */
function syncBar() {
  const orange = cur.screen === 'welcome' ? !$('#gnav').classList.contains('past') : cur.screen === 'grad' || cur.screen === 'app' && (cur.alum || cur.tab === 'home' && !cur.chat);
  $('meta[name=theme-color]').content = orange ? '#f47b20' : getComputedStyle(document.body).backgroundColor;
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncBar);
/* buttons sit on top of the keyboard, never under it */
if (window.visualViewport) {
  const vv = visualViewport, root = document.documentElement, fit = () => {
    const up = innerHeight - vv.height > 120 && vv.scale < 1.05;
    root.classList.toggle('kb', up);
    root.style.setProperty('--vh', up ? vv.height + 'px' : '100%');
    root.style.setProperty('--vt', up ? vv.offsetTop + 'px' : '0px');
  };
  vv.addEventListener('resize', fit);
  vv.addEventListener('scroll', fit);
}
function bind() {
  const on = (sel, ev, fn) => $(sel)?.addEventListener(ev, fn);
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-close],[data-ask],[data-alum],[data-go],[data-thank],[data-ev],[data-chat],[data-chat-invite],[data-chat-accept],[data-chat-no],[data-chat-demo],[data-chat-cancel],[data-opp],[data-save],[data-college],[data-cols-edit]');
    if (!t) return;
    if (t.hasAttribute('data-close')) { const d = t.closest('dialog'); if (d) closeDlg(d); return; }
    if (t.hasAttribute('data-ask')) { openAsk($('#v-alum').dataset.id, t.dataset.topic || ''); return; }
    if (t.dataset.save) { toggleSave(t.dataset.save, t); return; }
    if (t.dataset.opp) { openOpp(t.dataset.opp); return; }
    if (t.dataset.college) { const d = t.closest('dialog'), n = t.dataset.college; d ? closeDlg(d, () => openCollege(n)) : openCollege(n); return; }
    if (t.hasAttribute('data-cols-edit')) { openColPicker(); return; }
    if (t.dataset.thank) { thank(t.dataset.thank, t); return; }
    if (t.dataset.chat) { const d = t.closest('dialog'), id = t.dataset.chat; d ? closeDlg(d, () => go('chat-' + id)) : go('chat-' + id); return; }
    if (t.dataset.chatInvite) { openChatDlg(t.dataset.chatInvite, 'invite'); return; }
    if (t.dataset.chatAccept) { acceptInvite(t.dataset.chatAccept, t); return; }
    if (t.dataset.chatNo) { const c = S.chats.find(x => x.id === t.dataset.chatNo); if (c) { c.status = 'declined'; save(); renderChats(); refreshChatSlots(); updateDots(); toast(`Okay. You can still send ${byId(c.with).first} requests.`); } return; }
    if (t.dataset.chatDemo) { const c = S.chats.find(x => x.id === t.dataset.chatDemo); if (c) openChatDlg(c.with, 'alum', c.id); return; }
    if (t.dataset.chatCancel) { const c = S.chats.find(x => x.id === t.dataset.chatCancel); if (c) { c.status = 'cancelled'; save(); renderChats(); refreshChatSlots(); toast('Invite cancelled'); } return; }
    if (t.dataset.ev) { openEvent(t.dataset.ev); return; }
    if (t.dataset.alum && !S.signed) { const d = t.closest('dialog'); d ? closeDlg(d, openSignin) : openSignin(); return; }
    if (t.dataset.alum) { const d = t.closest('dialog'), id = t.dataset.alum; d ? closeDlg(d, () => go('alum-' + id)) : go('alum-' + id); return; }
    if (t.dataset.go) {
      const r = t.dataset.go;
      if (r === 'join' && S.route !== 'join') S.joinFrom = S.route;
      if (t.dataset.focus) S.exMode = 'people';
      go(r);
      if (t.dataset.focus) { setExMode('people'); $('#q').focus({preventScroll: true}); }
    }
  });
  $$('.dlg').forEach(d => d.addEventListener('cancel', e => { e.preventDefault(); closeDlg(d); }));
  addEventListener('hashchange', () => { const r = parse(location.hash); if (r && r !== S.route) go(r); });
  document.addEventListener('keydown', e => {
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (e.key === '/' && !['input', 'textarea', 'select'].includes(tag) && !$('dialog[open]') && cur.screen === 'app') { e.preventDefault(); S.exMode = 'people'; go('explore'); setExMode('people'); $('#q').focus(); }
    if (e.key === 'Escape' && (cur.alum || cur.chat) && !$('dialog[open]')) go(S.lastTab, {dir: -1});
  });

  /* welcome + setup */
  on('#signin', 'click', openSignin);
  on('#alum-door', 'click', () => { S.joinFrom = 'welcome'; go('join'); });
  on('#su-clubs', 'click', e => { const b = e.target.closest('[data-club]'); if (b) { toggle(S.me.clubs, b.dataset.club); renderSetup(); save(); } });
  on('#su-fields', 'click', e => { const b = e.target.closest('[data-fieldpick]'); if (b) { toggle(S.me.fields, b.dataset.fieldpick); renderSetup(); save(); } });
  on('#su-grade', 'click', e => { const b = e.target.closest('[data-grade]'); if (b) { S.me.grade = +b.dataset.grade; renderSetup(); save(); } });
  on('#su-go', 'click', () => {
    const editing = S.editing;
    S.me.setupDone = true; S.editing = false;
    if (editing) { go('you', {dir: -1}); toast('Interests saved'); }
    else { go('home'); dealIn(); }
  });
  on('#su-skip', 'click', () => { S.me.setupDone = true; go('home'); });
  on('#su-back', 'click', () => { if (S.editing) { S.editing = false; go('you', {dir: -1}); } else { S.signed = false; go('welcome', {dir: -1}); } });

  /* home */
  on('#topics', 'click', e => { const b = e.target.closest('[data-q]'); if (!b) return; Object.assign(S.f, {q: b.dataset.q, field: 'all', clubs: [], open: [], era: 'any'}); S.exMode = 'people'; go('explore'); renderExplore(true); });
  on('#rail-all', 'click', () => { Object.assign(S.f, {q: '', field: 'all', clubs: S.me.clubs.slice(), open: [], era: 'any'}); S.exMode = 'people'; go('explore'); renderExplore(true); });
  on('#college-all', 'click', () => { Object.assign(S.f, {q: '', field: 'all', clubs: [], open: [], era: 'college'}); S.exMode = 'people'; go('explore'); renderExplore(true); });
  on('#hm-field-more', 'click', () => { Object.assign(S.f, {q: '', field: S.me.fields[0] || 'all', clubs: [], open: [], era: 'any'}); S.exMode = 'people'; go('explore'); renderExplore(true); });
  const railBy = d => { const r = $('#rail'); r.scrollBy({left: d * r.clientWidth * .8, behavior: calm() ? 'auto' : 'smooth'}); };
  on('.rail-wrap', 'click', e => { const b = e.target.closest('[data-rail]'); if (b) railBy(+b.dataset.rail); });
  on('#rail', 'scroll', railEdges);
  addEventListener('resize', railEdges);
  on('#rail', 'keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); railBy(e.key === 'ArrowRight' ? 1 : -1); } });

  /* explore */
  on('#q', 'input', e => { S.f.q = e.target.value; renderExplore(false); save(); });
  on('#q', 'keydown', e => { if (e.key === 'Enter') e.target.blur(); });
  on('#q-clear', 'click', () => { S.f.q = ''; renderExplore(true); save(); $('#q').focus(); });
  on('#fieldchips', 'click', e => { const b = e.target.closest('[data-field]'); if (!b) return; S.f.field = b.dataset.field; renderExplore(true); save(); });
  on('#active-f', 'click', e => {
    const b = e.target.closest('[data-rm]'); if (!b) return;
    const k = b.dataset.rm, v = b.dataset.v;
    if (k === 'era') S.f.era = 'any'; else toggle(S.f[k], v);
    renderExplore(true); save();
  });
  on('#open-filters', 'click', () => { renderFilters(); renderExplore(false); openDlg($('#d-filt')); });
  on('#sort', 'change', e => { S.f.sort = e.target.value; renderExplore(true); save(); });
  on('#empty-clear', 'click', () => { Object.assign(S.f, {q: '', field: 'all', clubs: [], open: [], era: 'any'}); renderExplore(true); save(); });
  on('#d-filt', 'click', e => {
    const b = e.target.closest('[data-era],[data-fopen],[data-fclub]'); if (!b) return;
    if (b.dataset.era) S.f.era = b.dataset.era;
    else if (b.dataset.fopen) toggle(S.f.open, b.dataset.fopen);
    else toggle(S.f.clubs, b.dataset.fclub);
    renderFilters(); renderExplore(true); save();
  });
  on('#f-clear', 'click', () => { Object.assign(S.f, {clubs: [], open: [], era: 'any'}); renderFilters(); renderExplore(true); save(); });

  /* ask */
  const ap = $('#ask-panel');
  ap.addEventListener('change', e => { if (e.target.name === 'ask-type') { ask.type = e.target.value; syncAsk(); } });
  ap.addEventListener('input', e => { if (e.target.id === 'ask-msg') { ask.msg = e.target.value; syncAsk(); heed(e.target, ask.msg); } });
  ap.addEventListener('click', e => {
    const b = e.target.closest('[data-topic],[data-time],#ask-starter,#ask-send,#ask-see,#ask-mail-btn'); if (!b) return;
    if (b.hasAttribute('data-topic')) { ask.topic = ask.topic === b.dataset.topic ? '' : b.dataset.topic; syncAsk(); }
    else if (b.hasAttribute('data-time')) { toggle(ask.times, b.dataset.time); syncAsk(); }
    else if (b.id === 'ask-starter') {
      const m = $('#ask-msg');
      m.value = starter(); ask.msg = m.value; syncAsk();
      m.focus(); m.setSelectionRange(m.value.length, m.value.length);
      if (!calm()) m.animate([{boxShadow: '0 0 0 5px #f47b20'}, {boxShadow: '0 0 0 0 #f47b20'}], {duration: 600, easing: 'ease-out'});
    }
    else if (b.id === 'ask-mail-btn') {
      const w = $('#ask-mail-wrap'), open = w.hidden;
      w.hidden = !open;
      b.setAttribute('aria-expanded', String(open));
      b.textContent = open ? 'Hide email' : 'See email';
      if (open) { if (!calm()) w.animate([{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}], {duration: 300, easing: EASE}); w.scrollIntoView({block: 'nearest', behavior: calm() ? 'auto' : 'smooth'}); }
    }
    else if (b.id === 'ask-send') sendAsk();
    else if (b.id === 'ask-see') closeDlg($('#d-ask'), () => go('requests'));
  });

  /* requests + you */
  on('#req-seg', 'click', e => {
    const b = e.target.closest('[data-s]'); if (!b || b.dataset.s === S.reqTab) return;
    S.reqTab = b.dataset.s; renderReqs(); save();
    if (!calm()) $('#req-list').animate([{opacity: 0, transform: `translateX(${S.reqTab === 'done' ? 28 : -28}px)`}, {opacity: 1, transform: 'none'}], {duration: 320, easing: EASE});
  });
  on('#edit-int', 'click', () => { S.editing = true; go('setup'); });
  on('#hs-seg', 'click', e => {
    const b = e.target.closest('[data-hs]'); if (!b || b.dataset.hs === S.hs) return;
    S.hs = b.dataset.hs; renderYou(); save();
    if (!calm()) $('#hs-steps').animate([{opacity: 0, transform: 'translateY(6px)'}, {opacity: 1, transform: 'none'}], {duration: 280, easing: EASE});
  });
  on('#set-large', 'change', e => { S.set.large = e.target.checked; applySet(); save(); });
  on('#set-calm', 'change', e => { S.set.calm = e.target.checked; applySet(); save(); });
  on('#invite', 'click', () => openDlg($('#d-invite')));
  on('#hs-open', 'click', () => openDlg($('#d-home')));
  on('#empty-invite', 'click', () => openDlg($('#d-invite')));
  on('#inv-copy', 'click', () => {
    const fail = () => { const m = $('#inv-msg'); m.focus(); m.select(); toast('Text selected. Copy it with your keyboard.'); };
    try { navigator.clipboard.writeText($('#inv-msg').value).then(() => toast('Message copied'), fail); } catch (err) { fail(); }
  });
  on('#reset', 'click', () => confirmDlg('Reset the demo?', 'This clears your picks, requests and any alumni profiles made in this browser, then starts again from the welcome screen.', 'Reset', resetDemo));
  on('#signout', 'click', () => confirmDlg('Sign out?', 'You can sign back in with one tap. Your picks and requests stay saved in this browser.', 'Sign out', () => { S.signed = false; go('welcome', {dir: -1}); }));
  on('#c-ok', 'click', () => { const d = $('#d-confirm'), fn = d._ok; closeDlg(d, () => fn?.()); });
  $('#v-alum').addEventListener('scroll', e => { $('.pbar', e.currentTarget)?.classList.toggle('scrolled', e.currentTarget.scrollTop > 70); }, {passive: true});

  /* join */
  on('#jform', 'submit', e => e.preventDefault());
  [['j-first', 'first'], ['j-last', 'last'], ['j-email', 'email'], ['j-where', 'where'], ['j-what', 'what'], ['j-year', 'year'], ['j-field', 'field'], ['j-note', 'note']].forEach(([id, k]) => {
    const fn = e => { S.join[k] = e.target.value; setErr(id, ''); if (k === 'where' || k === 'what') setErr('j-where', ''); if (k === 'note') $('#j-note-n').textContent = `${e.target.value.length} of 220 characters`; renderPreview(); save(); };
    on('#' + id, 'input', fn);
    on('#' + id, 'change', fn);
  });
  on('#j-status', 'change', e => { S.join.status = e.target.value; $$('#j-status .chip').forEach(c => c.classList.toggle('on', $('input', c).checked)); renderJoinLabels(); renderPreview(); save(); });
  on('#j-clubs', 'click', e => { const b = e.target.closest('[data-jclub]'); if (!b) return; toggle(S.join.clubs, b.dataset.jclub); pressed($('#j-clubs'), 'data-jclub', v => S.join.clubs.includes(v)); renderPreview(); save(); });
  on('#j-tags', 'click', e => { const b = e.target.closest('[data-rmtag]'); if (!b) return; S.join.tags.splice(+b.dataset.rmtag, 1); renderTags(); renderPreview(); save(); });
  on('#j-sugg', 'click', e => { const b = e.target.closest('[data-sugg]'); if (b) addTag(b.dataset.sugg); });
  on('#j-tag-add', 'click', () => { const i = $('#j-tag'); addTag(i.value); i.value = ''; i.focus(); });
  on('#j-tag', 'keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addTag(e.target.value); e.target.value = ''; } });
  on('#j-open', 'change', () => { S.join.open = $$('#j-open input').filter(i => i.checked).map(i => i.value); $$('#j-open .opt').forEach(l => l.classList.toggle('sel', $('input', l).checked)); setErr('j-open', ''); renderPreview(); save(); });
  on('#j-cap', 'change', e => { S.join.cap = e.target.value; $$('#j-cap .chip').forEach(c => c.classList.toggle('on', $('input', c).checked)); save(); });
  on('#j-next', 'click', () => { const j = S.join; if (!validStep(j.step)) return; if (j.step < 3) { j.step++; save(); showStep(j.step, 1); } else submitJoin(); });
  on('#j-back', 'click', () => { const j = S.join; if (j.step > 0) { j.step--; save(); showStep(j.step, -1); } });
  on('#j-close', 'click', leaveJoin);
  on('#j-fin', 'click', () => { S.join = fresh().join; leaveJoin(); });
  on('#j-see', 'click', () => {
    const id = S.join.newId;
    S.join = fresh().join;
    if (!S.signed || S.role !== 'student') { S.signed = true; S.role = 'student'; S.me.setupDone = true; }
    S.lastTab = 'explore';
    go('alum-' + id);
    toast('This is how students see your profile');
  });


  /* v2 bindings */
  on('#accts', 'click', e => {
    const b = e.target.closest('[data-acct]'); if (!b) return;
    if (b.dataset.acct === 'personal') { const er = $('#si-err'); er.hidden = false; er.classList.remove('shake'); er.getBoundingClientRect(); if (!calm()) er.classList.add('shake'); return; }
    const role = b.dataset.acct;
    closeDlg($('#d-signin'), () => signIn(role));
  });
  on('#t-out', 'click', () => { S.signed = false; S.role = 'student'; go('welcome', {dir: -1}); });
  on('#t-pend', 'click', e => {
    const b = e.target.closest('[data-approve],[data-decline]'); if (!b) return;
    const ok = b.hasAttribute('data-approve'), id = ok ? b.dataset.approve : b.dataset.decline, a = pendingList().find(x => x.id === id), card = b.closest('.pcard');
    if (!a) return;
    const apply = () => {
      const ex = S.extra.find(x => x.id === id);
      if (ok) { if (ex) ex.isNew = false; else S.approved.push(id); }
      else if (ex) S.extra = S.extra.filter(x => x.id !== id);
      else S.declined.push(id);
      save(); renderTeacher();
      toast(ok ? `${a.first} is live. Students can find them now.` : `${a.first} was declined.`);
    };
    if (calm() || !card) return apply();
    card.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: `translateX(${ok ? 40 : -40}px)`}], {duration: 260, easing: EXIT, fill: 'forwards'}).onfinish = apply;
  });
  on('#t-reqs', 'click', e => {
    const b = e.target.closest('[data-flag]'); if (!b) return;
    const id = b.dataset.flag;
    if (S.flags[id]) delete S.flags[id]; else S.flags[id] = true;
    save();
    b.setAttribute('aria-pressed', String(!!S.flags[id]));
    b.innerHTML = icon('flag') + (S.flags[id] ? 'Flagged' : 'Flag');
    if (S.flags[id]) toast('Flagged. You can follow up with the student.');
  });
  on('#t-approve', 'change', e => { S.tset.approve = e.target.checked; save(); });
  on('#t-nudge', 'change', e => { S.tset.nudge = e.target.checked; save(); });
  on('#qa-ask', 'click', () => { $('#post-msg').value = ''; $('#post-hint').textContent = '0 of 280 characters'; $('#post-send').disabled = true; openDlg($('#d-post')); });
  on('#post-msg', 'input', e => { $('#post-hint').textContent = `${e.target.value.length} of 280 characters`; $('#post-send').disabled = e.target.value.trim().length < 10; heed(e.target, e.target.value); });
  on('#post-send', 'click', () => {
    const text = $('#post-msg').value.trim(); if (text.length < 10) return;
    const anon = $('#post-anon').checked;
    S.posts.unshift({id: 'p' + Date.now().toString(36), text, topic: $('#post-topic').value, by: cap(GRADES[S.me.grade] || 'student'), name: anon ? '' : `${S.me.first} ${S.me.last[0]}.`, at: Date.now(), same: 0, answers: [], fresh: true});
    S.qaSort = 'new'; save();
    closeDlg($('#d-post'), () => { renderQA(); $('#v-qa').scrollTop = 0; toast('Posted. Alumni who know this topic get an email.'); });
  });
  on('#qa-seg', 'click', e => {
    const b = e.target.closest('[data-qs]'); if (!b || b.dataset.qs === S.qaSort) return;
    const order = ['top', 'new', 'open'], d = order.indexOf(b.dataset.qs) > order.indexOf(S.qaSort) ? 1 : -1;
    S.qaSort = b.dataset.qs; save(); renderQA();
    if (!calm()) $('#qlist').animate([{opacity: 0, transform: `translateX(${d * 28}px)`}, {opacity: 1, transform: 'none'}], {duration: 320, easing: EASE});
  });
  on('#qlist', 'click', e => {
    const s1 = e.target.closest('[data-same]'), t1 = e.target.closest('[data-athx]');
    if (s1) {
      const id = s1.dataset.same, v = !S.same[id];
      if (v) S.same[id] = true; else delete S.same[id];
      s1.setAttribute('aria-pressed', String(v));
      $('b', s1).textContent = +s1.dataset.n + (v ? 1 : 0);
      if (!calm()) $('b', s1).animate([{transform: 'translateY(-10px)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 320, easing: EASE});
      if (v) burst(s1);
      save();
    } else if (t1) {
      const k = t1.dataset.athx, v = !S.athx[k];
      if (v) S.athx[k] = true; else delete S.athx[k];
      t1.setAttribute('aria-pressed', String(v));
      $('span', t1).textContent = v ? 'Thanked' : 'Thanks';
      $('b', t1).textContent = +t1.dataset.n + (v ? 1 : 0);
      if (v) burst(t1);
      save();
    }
  });
  on('#ev-panel', 'click', e => {
    if (!e.target.closest('#ev-go')) return;
    const id = evOpen, v = !S.rsvp.includes(id);
    if (v) S.rsvp.push(id); else S.rsvp.splice(S.rsvp.indexOf(id), 1);
    save(); renderEventPanel(); renderEvents(); renderYou();
    $('#ev-go')?.focus();
    toast(v ? "You're going. See you there." : 'Got it. You can RSVP again anytime.');
    if (v) { const r = $('#ev-go')?.getBoundingClientRect(); if (r) confetti(r.left + r.width / 2, r.top); }
  });
  on('#j-notify', 'change', e => { S.join.notify = e.target.value; $$('#j-notify .chip').forEach(c => c.classList.toggle('on', $('input', c).checked)); save(); });


  /* v3 bindings */
  on('#v-chat', 'submit', e => { e.preventDefault(); sendChat(); });
  on('#v-chat', 'input', e => { if (e.target.id === 'ch-input') { $('#ch-send').disabled = !e.target.value.trim(); $('#ch-warn').hidden = true; heed(e.target, e.target.value); } });
  on('#v-chat', 'click', e => {
    const m = e.target.closest('#ch-more,#ch-report,#ch-leave');
    const menu = $('#ch-menu');
    if (!m) { if (menu && !e.target.closest('#ch-menu')) menu.hidden = true; return; }
    const id = $('#v-chat').dataset.id, c = S.chats.find(x => x.id === id), a = c && byId(c.with);
    if (m.id === 'ch-more') { menu.hidden = !menu.hidden; m.setAttribute('aria-expanded', String(!menu.hidden)); return; }
    menu.hidden = true;
    if (m.id === 'ch-report') { S.flags[id] = true; save(); toast('Reported. In the real version, a teacher looks at this chat.'); }
    if (m.id === 'ch-leave' && c) confirmDlg('Leave this chat?', `You and ${a.first} won't be able to message here anymore. Requests still work.`, 'Leave chat', () => { c.status = 'left'; save(); refreshChatSlots(); go('requests', {dir: -1}); toast('You left the chat'); });
  });
  on('#cd-panel', 'change', e => { if (e.target.id === 'cd-agree') $('#cd-send').disabled = !e.target.checked; });
  on('#cd-panel', 'click', e => {
    const b = e.target.closest('#cd-send,#cd-demo,#cd-yes,#cd-no,#cd-open');
    if (!b) return;
    const a = byId(cd.alum);
    if (b.id === 'cd-send') {
      const c = {id: 'c' + Date.now().toString(36), with: a.id, status: 'pending-alum', msgs: [], at: Date.now(), unread: 0};
      S.chats.unshift(c);
      cd.chat = c.id; cd.state = 'sent';
      save(); refreshChatSlots(); renderChats(); renderChatDlg();
    } else if (b.id === 'cd-demo') { cd.state = 'alum'; renderChatDlg(); }
    else if (b.id === 'cd-yes') {
      const c = S.chats.find(x => x.id === cd.chat);
      if (c) openChatFor(c);
      cd.state = 'linked'; renderChatDlg();
      const r = $('#cd-panel .link-lock').getBoundingClientRect();
      setTimeout(() => confetti(r.left + r.width / 2, r.top + r.height / 2), calm() ? 0 : 380);
    } else if (b.id === 'cd-no') {
      const c = S.chats.find(x => x.id === cd.chat);
      if (c) c.status = 'declined';
      cd.state = 'declined';
      save(); refreshChatSlots(); renderChats(); renderChatDlg();
    } else if (b.id === 'cd-open') { const id = cd.chat; closeDlg($('#d-chat'), () => go('chat-' + id)); }
  });
  on('#t-chats', 'click', e => {
    const b = e.target.closest('[data-flag]'); if (!b) return;
    const id = b.dataset.flag;
    if (S.flags[id]) delete S.flags[id]; else S.flags[id] = true;
    save();
    b.setAttribute('aria-pressed', String(!!S.flags[id]));
    b.innerHTML = icon('flag') + (S.flags[id] ? 'Flagged' : 'Flag');
    if (S.flags[id]) toast('Flagged. You can follow up with both of them.');
  });
  on('#t-chatson', 'change', e => { S.tset.chats = e.target.checked; save(); toast(e.target.checked ? 'Chats are on. They still need both sides to say yes.' : 'Chats are off. Requests still work.'); });


  /* v4 bindings */
  on('#ex-seg', 'click', e => { const b = e.target.closest('[data-ex]'); if (!b || b.dataset.ex === S.exMode) return; setExMode(b.dataset.ex, true); save(); });
  on('#otype', 'click', e => { const b = e.target.closest('[data-otype]'); if (!b) return; S.oppType = b.dataset.otype; renderOpps(true); save(); });
  on('#opp-post', 'click', openPostOpp);
  on('#opps-all', 'click', () => { S.exMode = 'opps'; S.oppType = 'all'; go('explore'); setExMode('opps', false); });
  on('#opp-panel', 'input', e => {
    if (e.target.id !== 'app-msg') return;
    const n = e.target.value.trim().length;
    $('#app-send').disabled = n < 40;
    $('#app-hint').textContent = n < 40 ? 'Write at least two sentences.' : 'Looks good.';
  });
  on('#opp-panel', 'click', e => { if (e.target.closest('#app-send')) applyOpp(); });
  ['op-title', 'op-org', 'op-desc'].forEach(id => on('#' + id, 'input', () => {
    const n = x => $('#' + x).value.trim().length;
    $('#op-send').disabled = n('op-title') < 4 || n('op-org') < 3 || n('op-desc') < 30;
  }));
  on('#op-send', 'click', postOpp);
  on('#cl-q', 'input', renderColPicker);
  on('#d-cols', 'click', e => {
    const t = e.target.closest('[data-coltog],[data-colrm]');
    if (!t) return;
    const n = t.dataset.coltog || t.dataset.colrm;
    if (t.dataset.colrm || S.myColleges.includes(n)) S.myColleges = S.myColleges.filter(x => x !== n);
    else if (S.myColleges.length >= 12) { toast('You can pick up to 12 colleges'); return; }
    else S.myColleges.push(n);
    save(); renderColPicker();
  });
  $('#d-cols').addEventListener('close', () => { renderMyColleges(); renderYouCols(); hangHome(); });
  on('#college-panel', 'click', e => { if (e.target.closest('#col-invite')) closeDlg($('#d-college'), () => openDlg($('#d-invite'))); });
  on('#g-go', 'click', startGradJoin);
  on('#g-later', 'click', () => go('you', {dir: -1}));
  on('#g-close', 'click', () => go('you', {dir: -1}));
  on('#t-opps', 'click', e => {
    const b = e.target.closest('[data-oapprove],[data-odecline]');
    if (!b) return;
    const ok = b.hasAttribute('data-oapprove'), id = ok ? b.dataset.oapprove : b.dataset.odecline, card = b.closest('.pcard');
    const apply = () => {
      const posted = S.oppPosted.find(o => o.id === id);
      if (ok) { if (posted) posted.pending = false; else S.oppOk.push(id); }
      else S.oppNo.push(id);
      save(); renderTeacher(); refreshOpps();
      toast(ok ? 'Approved. Students can see it now.' : 'Declined. It stays hidden.');
    };
    if (calm() || !card) return apply();
    card.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: `translateX(${ok ? 40 : -40}px)`}], {duration: 260, easing: EXIT, fill: 'forwards'}).onfinish = apply;
  });
  on('#t-grad', 'change', e => { S.tset.grad = e.target.checked; save(); toast(e.target.checked ? 'Seniors get a one-tap alum invite after graduation.' : 'Graduation invites are off.'); });

  addEventListener('claude:export', e => e.detail?.setRows?.('#results', all().map(a => ({Name: a.first + ' ' + a.last, Class: String(a.cls), 'Doing now': a.now, Details: a.sub, Field: FIELD[a.field]?.label || '', 'Sports and clubs': a.clubs.join(', '), 'Ask about': a.ask.join('; '), 'Open to': a.open.map(o => OPEN[o].label).join(', ')}))));
}
function init() {
  buildStatic();
  buildV4();
  buildLanding();
  bind();
  applySet();
  let r = parse(location.hash) || S.route || 'welcome';
  go(r, {instant: true});
  window.Ad?.ready({wall: WALL.land});
}
let booted = false;
function start(data) {
  if (booted) return;
  booted = true;
  S = merge(data && data.v ? data : readLS());
  S.reqs.forEach(r => { if (r.status === 'sent' && Date.now() - r.at > 6000) r.status = 'seen'; delete r.fresh; delete r.just; });
  init();
}
const lettering = Promise.race([document.fonts?.load('400 100px "League Gothic"') ?? 0, new Promise(r => setTimeout(r, 2500))]).catch(() => 0);
try {
  if (hot?.ready) { hot.ready(d => lettering.then(() => start(d))); setTimeout(() => start(hot?.data || null), 4000); }
  else lettering.then(() => start(hot?.data || null));
} catch (e) { start(null); }
}
