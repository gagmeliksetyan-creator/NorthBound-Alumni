/* Northbound runs in practice mode until "firebase" is filled in: made-up people, saved only in your browser.
   How to switch it on: firebase/GO-LIVE.md. Not before the school says yes. */
export default {
  /* how school accounts end. The same ending is in firebase/firestore.rules, in schoolAccount(). */
  school: 'newton.k12.ma.us',
  /* true once the email script is running (firebase/emails.gs) */
  emails: false,
  /* who people can ask about their information, for privacy.html, like 'Ms. Alvarez in the College and Career Center' */
  contact: '',
  firebase: null
};
