# Switching Northbound on for real

`app/` works today in practice mode: made-up people, saved only in your own browser. This page is how to turn on real accounts. Nothing here has been done yet.

## First, the school has to say yes

Real students are under 18, so get these answers in writing before you make a single account.

- **The principal** agrees to a small pilot and picks the teachers who will check things.
- **A counselor** says who looks first when a student writes something worrying, and how fast, nights and weekends included. Northbound shows that student 988 and tells every teacher, but it can't check on anyone. A person has to.
- **The district** says who approves student data. Massachusetts districts usually sign a data privacy agreement with whoever keeps it. Ask how that works for a student project.
- **The school's IT office** tells you how student and staff emails end, and agrees to allow Northbound for student accounts. Google [blocks apps the school hasn't set up](https://support.google.com/a/answer/13288950) for anyone under 18, and the school is the one that handles parent permission.
- **Someone on staff** owns the Google account all this lives in. If it's yours, it leaves when you graduate.

## Set it up

1. **Make the project.** Open [console.firebase.google.com](https://console.firebase.google.com) and add a project. Say no to Google Analytics. Stay on the free Spark plan, which doesn't ask for a card.

2. **Turn on Google sign-in.** Security, Authentication, Get started, Sign-in method, Google, Enable. Pick a support email and save. Then Settings, Authorized domains, Add domain: `gagmeliksetyan-creator.github.io`.

3. **Make the database.** Databases & Storage, Firestore, Create database. Choose a location in the US (you can't change it later) and **production mode**.

4. **Paste in the rules.** Open `firebase/firestore.rules`. If IT gave you a different email ending, change it in `schoolAccount()`, with every dot written as `[.]`. Then in Firestore open Rules, replace everything with the file, and publish. Put the same ending in `app/config.js`, next to `school`.

5. **Add the first teacher.** In Firestore open Data and start a collection called `teachers`. The document ID is the teacher's email, all lowercase. Add three fields: `name` (string), `by` (string, your email) and `at` (timestamp, now). After that, teachers add each other under People.

6. **Connect the page.** Project settings, Your apps, Web. Copy the `firebaseConfig` it shows you into `app/config.js`, in place of `null`:

       firebase: { apiKey: '…', authDomain: '…', projectId: '…', appId: '…' }

   These values aren't secret. The rules are what protect everything. Commit to `main`, and the page is live a minute or two later.

7. **Send the emails.** Without this, alumni only find out about a question when they open Northbound, and teachers only find out about a report or a worrying message when they do. It also sends an alum one reminder when a question has waited four days.
   - Open [script.google.com](https://script.google.com) with the account that owns the project, and make a new project.
   - Paste in `firebase/emails.gs` and put your project ID on the `PROJECT` line.
   - In the script's settings, tick "Show appsscript.json", then paste in `firebase/appsscript.json`.
   - In the same settings, change the Google Cloud project to your Firebase project's number.
   - Pick `start` and press Run. It asks for permission once.
   - Set `emails: true` in `app/config.js`.

   A normal Google account can email [100 people a day](https://developers.google.com/apps-script/guides/services/quotas), a school one 1,500.

8. **Give IT the client ID.** It's in Authentication, Sign-in method, Google, Web SDK configuration. They add it in the Admin console and choose who may use it. Northbound only asks Google for a name and an email. Some schools already let students use any app that asks for nothing more than that, and then there's nothing to add.

9. **Decide about calls.** It starts with writing only. No calls, club visits, shadow days or opportunities until a teacher turns on "Allow calls and visits" in the Safety tab. For a first trial, leave it off.

10. **Try it before you invite anyone**, with one teacher, one student and one personal account, on a school Chromebook and on a phone. Sign up as an alum, approve yourself, ask, answer, chat, stop the chat, then delete the account.

## If something goes wrong

- **Pause chats, new sign-ups, or calls and visits:** Safety tab, any teacher.
- **Pause one person:** People tab. They can't come back with a new account on the same email.
- **Stop everything:** in Firestore, open Rules and publish this. Everyone is locked out in about a minute, and nothing is lost.

      rules_version = '2';
      service cloud.firestore { match /databases/{db}/documents { match /{any=**} { allow read, write: if false; } } }

- **Back to practice mode:** set `firebase: null` in `app/config.js`.
- **Erase it all for good:** Project settings, Delete project.

## How much fits on the free plan

Google gives you [50,000 reads and 20,000 writes a day](https://firebase.google.com/pricing). One visit by a student reads everything on their screens once. With 40 alumni and a busy board that's around 300 reads, so about 150 visits a day. That's plenty for a pilot. The whole school every day would need the paid plan.

## What was tested, and what wasn't

Tested on Google's own test versions of sign-in and the database, running on one computer:

- 810 checks of the rules, most of them attempts to break in (`firebase/tests/rules.test.mjs`).
- A student, an alum and a teacher going through every screen at the same time, starting from nothing.
- The email script, with the real database test server and a stand-in for sending.
- 118 sentences for the check on worrying messages (`firebase/tests/care.test.mjs`). It's a list of phrases, so it will miss some, and it will stop at some harmless ones.

Not tested, because it needs real accounts: Google's sign-in window, school accounts and Chromebooks, and real emails arriving. That's what step 10 is for.
