/* What students type and who should turn up. Uses the made-up alumni from practice mode.
   Add a line here whenever a search comes up empty and shouldn't, then fix app/js/find.js.
   node find.test.mjs */
import {find, fits} from '../../app/js/find.js';
import {ALUMNI} from '../../app/js/people.js';
const FINDS = {
  'nurse': 'priya-nair', 'nurses': 'priya-nair', 'how do i become a nurse': 'priya-nair', 'nursing': 'priya-nair',
  'doctor': 'kwame-asante', 'medical school': 'kwame-asante', 'lawyer': 'marcus-bell', 'law school': 'marcus-bell', 'politics': 'marcus-bell',
  'electrician': 'jamal-thompson', 'plumber': 'jamal-thompson', 'apprentice': 'jamal-thompson',
  'programmer': 'ethan-park', 'coding': 'ethan-park', 'engineers': 'daniel-reyes', 'aerospace': 'tyler-nguyen', 'trade school': 'jamal-thompson', 'film school': 'chloe-dubois',
  'teacher': 'olivia-brooks', 'musician': 'sofia-martinez', 'movies': 'chloe-dubois', 'reporter': 'grace-oneill', 'journalist': 'grace-oneill',
  'army': 'lucas-ferreira', 'scientist': 'ben-adler', 'accountant': 'maya-okafor', 'entrepreneur': 'emily-chen',
  'bc': 'maya-okafor', 'boston college': 'maya-okafor', 'bu': 'grace-oneill', 'northeastern': 'daniel-reyes', 'neu': 'daniel-reyes', 'bhcc': 'aiden-walsh', 'nyu': 'isabella-rossi', 'mit': 'ethan-park', 'someone who went to umass': 'priya-nair',
  'fafsa': 'aiden-walsh', 'financial aid': 'aiden-walsh', 'scholarships': 'lucas-ferreira', 'paying for college': 'aiden-walsh', 'community college': 'aiden-walsh',
  'gap year': 'ben-adler', 'undecided': 'noah-kim', 'maya': 'maya-okafor', 'okafor': 'maya-okafor', 'class of 2022': 'jamal-thompson', "o'neill": 'grace-oneill', 'aid': 'aiden-walsh'
};
/* and what must not match, so a search stays worth using */
const NOT = {'nurse': 'marcus-bell', 'lawyer': 'priya-nair', 'electrician': 'grace-oneill', 'internship': 'lucas-ferreira', 'teacher': 'ethan-park', 'maya': 'daniel-reyes', 'bc': 'emily-chen', 'bu': 'emily-chen', 'music': 'marcus-bell'};
let bad = 0, n = 0; const ids = q => find(ALUMNI, q).map(a => a.id);
for (const [q, id] of Object.entries(FINDS)) { n++; const r = ids(q); if (!r.includes(id)) { bad++; console.log('MISSED ', q, 'should find', id, r); } if (r.length > 9) { bad++; console.log('TOO MANY', q, r.length); } }
for (const [q, id] of Object.entries(NOT)) { n++; if (ids(q).includes(id)) { bad++; console.log('WRONG  ', q, 'found', id); } }
n += 2; if (ids('zzzz').length) { bad++; console.log('nonsense found someone'); } if (ids('').length !== ALUMNI.length) { bad++; console.log('an empty search should show everyone'); }
/* who else fits a topic, when somebody doesn't answer */
const FITS = {'Getting a job in journalism': 'grace-oneill', 'Computer science': 'ethan-park', 'Paying with an ROTC scholarship': 'lucas-ferreira', 'Medical school': 'kwame-asante'};
for (const [t, id] of Object.entries(FITS)) { n++; const f = fits(ALUMNI, t); if (!f.get(id)) { bad++; console.log('NO FIT ', t, id); } }
n++; if (fits(ALUMNI, 'Your first year of college').size) { bad++; console.log('loose words should fit nobody', [...fits(ALUMNI, 'Your first year of college').keys()]); }
console.log(n, 'searches,', bad, 'wrong');
