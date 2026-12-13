import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { REMOTE_DB_CONFIG, USE_REMOTE_DB } from './config';

let app = null;
let auth = null;
let db = null;

if (USE_REMOTE_DB && REMOTE_DB_CONFIG.firebase.apiKey) {
  app = getApps().length > 0 ? getApp() : initializeApp(REMOTE_DB_CONFIG.firebase);
  auth = getAuth(app);
  db = getFirestore(app);
}

export { app, auth, db };
