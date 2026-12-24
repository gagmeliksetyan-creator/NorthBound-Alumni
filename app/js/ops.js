/* Little markers the two data layers understand, so the rest of the app never has to know which one is running. */
export const NOW = {$: 'now'};
export const plus = n => ({$: 'plus', n});
export const time = ms => ({$: 'time', ms});
export const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(15)), b => 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'[b % 55]).join('');
/* data layer:
     onUser(fn)                          fn({uid, email, name}) or fn(null)
     signIn(person) signOut() closeAccount()
     get(path)                           one document, or null
     watch(path, fn, bad)                one document, live. Returns a function that stops it
     list(folder, {field: value}, fn, bad, {by, latest})   documents, live
     fetch(folder, {field: value})       documents, once
     commit([[verb, path, data], ...])   all of it or none of it. verb: add, set, change, remove */
