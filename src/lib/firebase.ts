import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const hasFirebaseConfig = !!import.meta.env.VITE_FIREBASE_API_KEY;

const app = hasFirebaseConfig ? initializeApp(firebaseConfig) : null as any;
const db = hasFirebaseConfig ? getFirestore(app, import.meta.env.VITE_FIREBASE_DATABASE_ID) : null as any;
const auth = hasFirebaseConfig ? getAuth(app) : null as any;
const storage = hasFirebaseConfig ? getStorage(app) : null as any;

export { app, db, auth, storage };
