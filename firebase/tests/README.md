# Tests

These run on Google's own test database, on your computer. No real accounts, no real emails, nothing leaves the machine.

You need Node 22 and Java 25. From this folder:

    npm i --no-save --legacy-peer-deps firebase@13.5.1 @firebase/rules-unit-testing@5.0.2 firebase-tools@16.0.1
    npx firebase emulators:start --only firestore --project demo-northbound --config ../firebase.json

Then, in a second window:

    node rules.test.mjs
    node emails.test.mjs
    node care.test.mjs
    node find.test.mjs

`rules.test.mjs` tries to get around the rules the way a stranger, a student or an alum might, and checks that the things people should be able to do still work. Run it every time you change `firestore.rules`.

`emails.test.mjs` runs the email script with a stand-in for sending, and checks who gets what.

`care.test.mjs` goes through sentences that should show a student who to call, and sentences that shouldn't. It needs nothing but Node.
