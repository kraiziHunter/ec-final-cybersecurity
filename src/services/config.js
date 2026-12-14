/**
 * Единая точка переключения источника данных:
 * false — автономный режим (localStorage + src/data/*.js)
 * true  — облачная БД (Firebase Firestore / Supabase через переменные .env)
 */
export const USE_REMOTE_DB = Boolean(import.meta.env.VITE_FIREBASE_API_KEY);

export const ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL || '').trim().toLowerCase();

export function isAdminUser(user) {
  if (!ADMIN_EMAIL || !user?.email) return false;
  return user.email.trim().toLowerCase() === ADMIN_EMAIL;
}

export const REMOTE_DB_CONFIG = {
  firebase: {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
  },
  supabase: {
    url: import.meta.env.VITE_SUPABASE_URL || '',
    anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  },
};
