/* The real thing: Google sign-in and Google's database (Firebase). Who can see what is decided by firebase/firestore.rules. */
import {initializeApp, initializeAuth, browserLocalPersistence, browserPopupRedirectResolver, inMemoryPersistence, connectAuthEmulator, GoogleAuthProvider, signInWithPopup, signInWithCredential, reauthenticateWithPopup, onAuthStateChanged, signOut, deleteUser,
  initializeFirestore, connectFirestoreEmulator, doc, collection, query, where as is, orderBy, limitToLast, getDoc, getDocs, onSnapshot, writeBatch, serverTimestamp, increment, Timestamp} from '../../vendor/firebase.js';

const out = v => v instanceof Timestamp ? v.toMillis() : Array.isArray(v) ? v.map(out) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, out(x)])) : v;
const put = v => Array.isArray(v) ? v.map(put) : v && typeof v === 'object' ? (v.$ === 'now' ? serverTimestamp() : v.$ === 'plus' ? increment(v.n) : v.$ === 'time' ? Timestamp.fromMillis(v.ms) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, put(x)]))) : v;

/* test: {auth, host, port} points at Google's test servers on your own computer */
export function open(config, school, test) {
  const app = initializeApp(config, test?.name), auth = initializeAuth(app, test?.memory ? {persistence: inMemoryPersistence} : {persistence: browserLocalPersistence, popupRedirectResolver: browserPopupRedirectResolver}), fs = initializeFirestore(app, {ignoreUndefinedProperties: true});
  if (test) { connectAuthEmulator(auth, test.auth, {disableWarnings: true}); connectFirestoreEmulator(fs, test.host, test.port); }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({prompt: 'select_account'});
  const ref = path => doc(fs, path), row = d => d.exists() ? {id: d.id, ...out(d.data({serverTimestamps: 'estimate'}))} : null;
  const q = (folder, where = {}, {by, latest} = {}) => query(collection(fs, folder), ...Object.entries(where).map(([k, v]) => is(k, '==', v)), ...(by ? [orderBy(by)] : []), ...(latest ? [limitToLast(latest)] : []));
  const oops = bad => e => { if (auth.currentUser) (bad || console.warn)(e); };
  return {
    practice: false, school, auth, fs,
    onUser: fn => onAuthStateChanged(auth, u => fn(u ? {uid: u.uid, email: (u.email || '').toLowerCase(), name: u.displayName || ''} : null)),
    /* the test servers take a made-up Google account instead of a real one */
    signIn: p => test && p ? signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({sub: p.uid, email: p.email, name: p.name, email_verified: true}))) : signInWithPopup(auth, provider),
    signOut: () => signOut(auth),
    /* Google wants a fresh sign-in before it deletes an account. Asking right at the tap keeps phones from blocking the window, and nothing is gone yet if somebody closes it. */
    async prove() { if (Date.now() - Date.parse(auth.currentUser.metadata.lastSignInTime) > 240000) await reauthenticateWithPopup(auth.currentUser, provider); },
    async closeAccount() {
      try { await deleteUser(auth.currentUser); } catch (e) { if (e.code !== 'auth/requires-recent-login') throw e; await reauthenticateWithPopup(auth.currentUser, provider); await deleteUser(auth.currentUser); }
    },
    get: async path => row(await getDoc(ref(path))),
    /* only what Google has confirmed: right after sign-up, everything else depends on the account really being there */
    watch: (path, fn, bad) => onSnapshot(ref(path), {includeMetadataChanges: true}, d => { if (!d.metadata.hasPendingWrites) fn(row(d)); }, oops(bad)),
    list: (folder, where, fn, bad, opt) => onSnapshot(q(folder, where, opt), s => fn(s.docs.map(row)), oops(bad)),
    fetch: async (folder, where, opt) => (await getDocs(q(folder, where, opt))).docs.map(row),
    commit(ops) {
      const b = writeBatch(fs);
      for (const [verb, path, data] of ops) verb === 'remove' ? b.delete(ref(path)) : verb === 'change' ? b.update(ref(path), put(data)) : b.set(ref(path), put(data));
      return b.commit();
    }
  };
}
