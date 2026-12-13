import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile as firebaseUpdateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { USE_REMOTE_DB } from './config';
import { auth, db } from './firebase';
import { getBestScore } from './quizService';

const USERS_KEY = 'ec_cyber_users_v1';
const SESSION_KEY = 'ec_cyber_session_v1';

const DEFAULT_PROGRESS = {
  passwordsChecked: 0,
  strongPasswordsFound: 0,
  cryptoUsed: false,
  studiedHygieneIds: [],
  ctfSolvedIds: [],
  checklist: {
    mod_linux: false,
    mod_network: false,
    mod_appsec: false,
    mod_crypto: false,
  },
  bookmarks: [],
  notes: '1. Повторить модель OSI и анализ трафика в Wireshark.\n2. Пройти все 6 кейсов фишинг-квиза в Cyber Lab.',
};

const DEMO_PROGRESS = {
  ...DEFAULT_PROGRESS,
  passwordsChecked: 3,
  strongPasswordsFound: 1,
  cryptoUsed: true,
  studiedHygieneIds: ['hyg-1', 'hyg-2'],
  ctfSolvedIds: ['ctf-decode-1'],
  checklist: {
    mod_linux: true,
    mod_network: true,
    mod_appsec: false,
    mod_crypto: false,
  },
  bookmarks: [
    {
      id: 'SEC-202',
      type: 'Модуль',
      title: 'Безопасность веб-приложений (AppSec)',
      url: '/curriculum',
    },
  ],
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Игнорируем ошибку квоты
  }
}

function sanitizeUser(user) {
  if (!user) return null;
  const copy = { ...user };
  delete copy.password;
  return copy;
}

function normalizeProgress(progress) {
  return {
    ...DEFAULT_PROGRESS,
    ...(progress || {}),
    checklist: {
      ...DEFAULT_PROGRESS.checklist,
      ...(progress?.checklist || {}),
    },
  };
}

function mapFirebaseAuthError(error) {
  const code = error?.code || '';
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found'
  ) {
    return new Error('Неверный email или пароль.');
  }
  if (code === 'auth/email-already-in-use') {
    return new Error('Пользователь с таким email уже зарегистрирован.');
  }
  if (code === 'auth/weak-password') {
    return new Error('Пароль должен содержать минимум 6 символов.');
  }
  if (code === 'auth/invalid-email') {
    return new Error('Некорректный формат email.');
  }
  if (code === 'auth/too-many-requests') {
    return new Error('Слишком много попыток. Попробуйте позже.');
  }
  if (code === 'auth/operation-not-allowed') {
    return new Error('Вход по Email/Password не включён в Firebase Console.');
  }
  return new Error(error?.message || 'Ошибка авторизации Firebase.');
}

async function ensureFirestoreUserDoc(fbUser, overrides = {}) {
  const userRef = doc(db, 'users', fbUser.uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    const data = snap.data();
    return sanitizeUser({
      id: fbUser.uid,
      ...data,
      progress: normalizeProgress(data.progress),
    });
  }

  const profile = {
    id: fbUser.uid,
    fullName: overrides.fullName || fbUser.displayName || 'Участник Cyber Lab',
    email: (fbUser.email || overrides.email || '').toLowerCase(),
    role: overrides.role || 'Участник',
    grade: overrides.grade || 'Уровень 1–3',
    createdAt: new Date().toISOString(),
    progress: normalizeProgress(overrides.progress),
  };

  await setDoc(userRef, profile);
  return sanitizeUser(profile);
}

export async function login(email, password) {
  if (USE_REMOTE_DB && auth && db) {
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      return await ensureFirestoreUserDoc(cred.user);
    } catch (error) {
      throw mapFirebaseAuthError(error);
    }
  }

  const users = readJson(USERS_KEY, []);
  const found = users.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
  );

  if (!found) {
    throw new Error('Неверный email или пароль.');
  }

  writeJson(SESSION_KEY, found.id);
  return sanitizeUser(found);
}

export async function register({ fullName, email, password, role, grade }) {
  if (USE_REMOTE_DB && auth && db) {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await firebaseUpdateProfile(cred.user, { displayName: fullName.trim() });
      return await ensureFirestoreUserDoc(cred.user, {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        role: role || 'Участник',
        grade: grade || 'Уровень 1–3',
        progress: DEFAULT_PROGRESS,
      });
    } catch (error) {
      throw mapFirebaseAuthError(error);
    }
  }

  const users = readJson(USERS_KEY, []);
  const exists = users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (exists) {
    throw new Error('Пользователь с таким email уже зарегистрирован.');
  }

  const newUser = {
    id: `USR-${Date.now().toString(36).toUpperCase()}`,
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    password,
    role: role || 'Участник',
    grade: grade || 'Уровень 1–3',
    createdAt: new Date().toISOString(),
    progress: { ...DEFAULT_PROGRESS },
  };

  writeJson(USERS_KEY, [newUser, ...users]);
  writeJson(SESSION_KEY, newUser.id);
  return sanitizeUser(newUser);
}

export async function demoLogin() {
  const demoEmail = 'demo@cyberlab.org';
  const demoPassword = 'DemoPassword123!';

  if (USE_REMOTE_DB && auth && db) {
    try {
      const cred = await signInWithEmailAndPassword(auth, demoEmail, demoPassword);
      return await ensureFirestoreUserDoc(cred.user, {
        fullName: 'Демо-профиль #01',
        email: demoEmail,
        role: 'Исследователь Cyber Lab',
        grade: 'Уровень 1–3',
        progress: DEMO_PROGRESS,
      });
    } catch (error) {
      if (
        error?.code === 'auth/user-not-found' ||
        error?.code === 'auth/invalid-credential'
      ) {
        try {
          const cred = await createUserWithEmailAndPassword(auth, demoEmail, demoPassword);
          await firebaseUpdateProfile(cred.user, { displayName: 'Демо-профиль #01' });
          return await ensureFirestoreUserDoc(cred.user, {
            fullName: 'Демо-профиль #01',
            email: demoEmail,
            role: 'Исследователь Cyber Lab',
            grade: 'Уровень 1–3',
            progress: DEMO_PROGRESS,
          });
        } catch (createError) {
          throw mapFirebaseAuthError(createError);
        }
      }
      throw mapFirebaseAuthError(error);
    }
  }

  const users = readJson(USERS_KEY, []);
  let demoUser = users.find((u) => u.email === demoEmail);

  if (!demoUser) {
    demoUser = {
      id: 'USR-DEMO-01',
      fullName: 'Демо-профиль #01',
      email: demoEmail,
      password: demoPassword,
      role: 'Исследователь Cyber Lab',
      grade: 'Уровень 1–3',
      createdAt: new Date().toISOString(),
      progress: { ...DEMO_PROGRESS },
    };
    writeJson(USERS_KEY, [demoUser, ...users]);
  }

  writeJson(SESSION_KEY, demoUser.id);
  return sanitizeUser(demoUser);
}

export async function logout() {
  if (USE_REMOTE_DB && auth) {
    try {
      await signOut(auth);
    } catch {
      // Ignore
    }
    return;
  }

  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
}

export function getCurrentUser() {
  if (USE_REMOTE_DB) {
    return null;
  }
  const sessionId = readJson(SESSION_KEY, null);
  if (!sessionId) return null;
  const users = readJson(USERS_KEY, []);
  const found = users.find((u) => u.id === sessionId);
  return sanitizeUser(found);
}

export function subscribeToAuth(callback) {
  if (USE_REMOTE_DB && auth && db) {
    return onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        callback(null);
        return;
      }
      try {
        const profile = await ensureFirestoreUserDoc(fbUser);
        callback(profile);
      } catch {
        callback(null);
      }
    });
  }

  callback(getCurrentUser());
  return () => {};
}

export async function getUserDashboardData() {
  if (USE_REMOTE_DB && auth && db) {
    const fbUser = auth.currentUser;
    if (!fbUser) return null;
    const user = await ensureFirestoreUserDoc(fbUser);
    const bestQuiz = await getBestScore();
    return { user, bestQuiz };
  }

  const user = getCurrentUser();
  if (!user) return null;

  const bestQuiz = await getBestScore();
  return {
    user,
    bestQuiz,
  };
}

export async function updateUserProgress(patch) {
  if (USE_REMOTE_DB && auth && db) {
    const fbUser = auth.currentUser;
    if (!fbUser) return null;

    const current = await ensureFirestoreUserDoc(fbUser);
    const nextProgress = normalizeProgress({
      ...current.progress,
      ...patch,
    });

    const userRef = doc(db, 'users', fbUser.uid);
    await updateDoc(userRef, { progress: nextProgress });

    return sanitizeUser({
      ...current,
      progress: nextProgress,
    });
  }

  const sessionId = readJson(SESSION_KEY, null);
  if (!sessionId) return null;

  const users = readJson(USERS_KEY, []);
  const updatedUsers = users.map((u) => {
    if (u.id !== sessionId) return u;
    return {
      ...u,
      progress: {
        ...DEFAULT_PROGRESS,
        ...(u.progress || {}),
        ...patch,
      },
    };
  });

  writeJson(USERS_KEY, updatedUsers);
  const updated = updatedUsers.find((u) => u.id === sessionId);
  return sanitizeUser(updated);
}

export async function updateProfile(patch) {
  if (USE_REMOTE_DB && auth && db) {
    const fbUser = auth.currentUser;
    if (!fbUser) return null;

    const current = await ensureFirestoreUserDoc(fbUser);
    const nextFullName = patch.fullName ?? current.fullName;

    if (patch.fullName) {
      await firebaseUpdateProfile(fbUser, { displayName: nextFullName });
    }

    const userRef = doc(db, 'users', fbUser.uid);
    await updateDoc(userRef, { fullName: nextFullName });

    return sanitizeUser({
      ...current,
      fullName: nextFullName,
    });
  }

  const sessionId = readJson(SESSION_KEY, null);
  if (!sessionId) return null;

  const users = readJson(USERS_KEY, []);
  const updatedUsers = users.map((u) => {
    if (u.id !== sessionId) return u;
    return {
      ...u,
      fullName: patch.fullName ?? u.fullName,
    };
  });

  writeJson(USERS_KEY, updatedUsers);
  const updated = updatedUsers.find((u) => u.id === sessionId);
  return sanitizeUser(updated);
}
