/* The choices people pick from, the same ones as in the demo. */
export const FIELDS = [['business', 'Business'], ['tech', 'Engineering & CS'], ['health', 'Health & medicine'], ['arts', 'Arts & media'], ['law', 'Law & government'], ['science', 'Science'], ['edu', 'Teaching'], ['trades', 'Trades'], ['service', 'Military']];
export const FIELD = Object.fromEntries(FIELDS);
export const CLUBS = ['Soccer', 'Basketball', 'Football', 'Track & cross country', 'Swimming', 'Tennis', 'DECA', 'Debate', 'Model UN', 'Robotics', 'Math team', 'Science Olympiad', 'Theater', 'Band & orchestra', 'Newspaper', 'Key Club', 'Student council'];
export const OPEN = {
  q: {label: 'Quick question', desc: 'Answers in writing', icon: 'chat', join: 'Quick questions', jdesc: 'Answer in writing, on your own time'},
  call: {label: '15-minute call', desc: 'On video, set up by a teacher', icon: 'video', join: '15-minute calls', jdesc: 'On video. A teacher sets up the link'},
  club: {label: 'Talk at a club', desc: 'Visits or video-calls a club meeting', icon: 'group', join: 'Talking to a club', jdesc: 'Join a club meeting in person or on video'},
  shadow: {label: 'Shadow day', desc: 'Spend part of a day at their work', icon: 'brief', join: 'Shadow days', jdesc: 'A student spends part of a day with you'},
  chat: {label: 'Direct chat', desc: 'Opens only if you both say yes', icon: 'chat2', join: 'Direct chat', jdesc: 'Only after you and the student both say yes'},
  opp: {label: 'Opportunity', desc: '', icon: 'brief'}
};
export const OPEN_TO = ['q', 'call', 'club', 'shadow', 'chat'];
/* While teachers keep calls and visits off, everything happens in writing. */
export const kindsOn = site => site.calls ? OPEN_TO : ['q', 'chat'];
export const STATUS = {college: 'In college', work: 'Working', trade: 'In the trades', service: 'Military', gap: 'Gap year', other: 'Something else'};
export const WHERE = {
  college: ['College', 'e.g. UMass Amherst', 'Major', 'e.g. Nursing'],
  work: ['Where you work', 'e.g. a hospital, a startup, a school', 'Your role', 'e.g. Software engineer'],
  trade: ['Program or company', 'e.g. Union apprenticeship', 'Trade', 'e.g. Electrical'],
  service: ['Branch or program', 'e.g. Army ROTC', 'Role or focus', 'e.g. Officer candidate'],
  gap: ['Where you are', 'e.g. Working in Boston', "What you're doing", 'e.g. Saving up for school'],
  other: ['What you do now', 'e.g. Retired, or home with two kids', 'What you did before that', 'e.g. Nurse for 30 years']
};
export const TIMES = ['Weekday afternoons', 'Weekday evenings', 'Weekends'];
export const SUGG = ['College applications', 'Picking a major', 'Paying for college', 'Internships', 'Starting a business', 'Moving away from home', 'Your first job', 'Balancing sports and school', 'Being first in your family'];
export const CAPS = [[2, '1 or 2'], [5, '3 to 5'], [999, 'No limit']];
export const NOTIFY = [['each', 'Every request'], ['weekly', 'Once a week']];
export const REPLY = ['within a day', 'in 1 or 2 days', 'in a few days'];
export const YEAR = {9: 'freshman', 10: 'sophomore', 11: 'junior', 12: 'senior'};
export const QA_TOPICS = ['College applications', 'Classes', 'Clubs and sports', 'College options', 'Internships', 'Jobs and careers', 'Paying for college', 'Other'];
export const OTYPE = {intern: 'Internship', shadow: 'Shadow day', job: 'Summer job', research: 'Research', volunteer: 'Volunteer'};
export const TOPICS = [['College essays', 'essay'], ['Early decision', 'early decision'], ['Community college', 'community college'], ['Engineering', 'engineering'], ['Nursing', 'nursing'], ['Gap year', 'gap year'], ['Paying for college', 'paying'], ['Starting a business', 'business'], ['Apprenticeships', 'apprentice'], ['ROTC', 'rotc'], ['Pre-med', 'pre-med']];

/* What can't be sent. firestore.rules checks the same four things, so skipping this page doesn't help. */
export const notAllowed = t => {
  t = String(t || '');
  if (/[0-9]{3}[^0-9A-Za-z]{0,3}[0-9]{3}[^0-9A-Za-z]{0,3}[0-9]{4}/.test(t)) return 'Phone numbers';
  if (/[^\s]@[^\s]+[.][^\s]+/.test(t)) return 'Email addresses';
  if (/(^|\s)@[A-Za-z0-9_.]{2,}/.test(t)) return 'Social handles';
  if (/(https?:\/\/|www[.])/i.test(t)) return 'Links';
  return '';
};
/* how a student who did the same thing would say it */
export const TOO = {Soccer: 'I play soccer too', Basketball: 'I play basketball too', Football: 'I play football too', 'Track & cross country': 'I run track too', Swimming: 'I swim too', Tennis: 'I play tennis too', DECA: "I'm in DECA too", Debate: "I'm on the debate team too", 'Model UN': 'I do Model UN too', Robotics: "I'm on the robotics team too", 'Math team': "I'm on the math team too", 'Science Olympiad': 'I do Science Olympiad too', Theater: 'I do theater too', 'Band & orchestra': "I'm in band too", Newspaper: 'I write for the school paper too', 'Key Club': "I'm in Key Club too", 'Student council': "I'm on student council too"};
