/* What the app uses from Google's Firebase library. To pack it again:
   npm i firebase@13.5.1 esbuild
   npx esbuild firebase/sdk.js --bundle --minify --format=esm --target=es2020 --platform=browser --legal-comments=none --outfile=vendor/firebase.js */
export { initializeApp } from 'firebase/app';
export { initializeAuth, browserLocalPersistence, browserPopupRedirectResolver, inMemoryPersistence, connectAuthEmulator, GoogleAuthProvider, signInWithPopup, signInWithCredential, reauthenticateWithPopup, onAuthStateChanged, signOut, deleteUser } from 'firebase/auth';
export { initializeFirestore, connectFirestoreEmulator, doc, collection, query, where, orderBy, limitToLast, getDoc, getDocs, onSnapshot, writeBatch, serverTimestamp, increment, Timestamp } from 'firebase/firestore';
