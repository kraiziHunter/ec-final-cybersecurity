import { getApplications } from './applicationsService';
import { USE_REMOTE_DB } from './config';
import { getBestScore } from './quizService';

const USERS_KEY = 'ec_cyber_users_v1';
const SESSION_KEY = 'ec_cyber_session_v1';

const DEFAULT_PROGRESS = {
  passwordsChecked: 0,
  strongPasswordsFound: 0,
  cryptoUsed: false,
  studiedHygieneIds: [],
  checklist: {
    doc_edu: false,
    doc_id: false,
    doc_med: false,
    doc_photo: false,
  },
  bookmarks: [],
  notes: '1. Повторить модель OSI и анализ трафика в Wireshark.\n2. Пройти все 6 кейсов фишинг-квиза в Cyber Lab.',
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

export async function login(email, password) {
  if (USE_REMOTE_DB) {
    // Точка интеграции с Firebase Auth signInWithEmailAndPassword / Supabase signInWithPassword
    throw new Error('Remote DB auth is not configured yet.');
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
  if (USE_REMOTE_DB) {
    // Точка интеграции с Firebase Auth createUserWithEmailAndPassword / Supabase signUp
    throw new Error('Remote DB auth is not configured yet.');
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
    phone: '+996 (700) 00-00-00',
    role: role || 'Абитуриент (9 / 11 класс)',
    grade: grade || '11 класс',
    applicationStatus: 'Заявка принята → Ожидает собеседования',
    createdAt: new Date().toISOString(),
    progress: { ...DEFAULT_PROGRESS },
  };

  writeJson(USERS_KEY, [newUser, ...users]);
  writeJson(SESSION_KEY, newUser.id);
  return sanitizeUser(newUser);
}

export async function demoLogin() {
  const demoEmail = 'demo.applicant@cyberlab.org';
  const users = readJson(USERS_KEY, []);
  let demoUser = users.find((u) => u.email === demoEmail);

  if (!demoUser) {
    demoUser = {
      id: 'USR-DEMO-01',
      fullName: 'Асанов Тимур (Демо-профиль)',
      email: demoEmail,
      password: 'DemoPassword123!',
      phone: '+996 (700) 55-44-33',
      role: 'Абитуриент (9 / 11 класс)',
      grade: '11 класс',
      applicationStatus: 'Заявка принята → Ожидает собеседования',
      createdAt: new Date().toISOString(),
      progress: {
        ...DEFAULT_PROGRESS,
        passwordsChecked: 3,
        strongPasswordsFound: 1,
        cryptoUsed: true,
        studiedHygieneIds: ['hyg-1', 'hyg-2'],
        checklist: {
          doc_edu: true,
          doc_id: true,
          doc_med: false,
          doc_photo: false,
        },
        bookmarks: [
          {
            id: 'SEC-202',
            type: 'Модуль',
            title: 'Безопасность веб-приложений (AppSec)',
            url: '/curriculum',
          },
        ],
      },
    };
    writeJson(USERS_KEY, [demoUser, ...users]);
  }

  writeJson(SESSION_KEY, demoUser.id);
  return sanitizeUser(demoUser);
}

export async function logout() {
  if (USE_REMOTE_DB) {
    // signOut()
  }
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
}

export function getCurrentUser() {
  const sessionId = readJson(SESSION_KEY, null);
  if (!sessionId) return null;
  const users = readJson(USERS_KEY, []);
  const found = users.find((u) => u.id === sessionId);
  return sanitizeUser(found);
}

export async function getUserDashboardData() {
  const user = getCurrentUser();
  if (!user) return null;

  const [applications, bestQuiz] = await Promise.all([getApplications(), getBestScore()]);
  return {
    user,
    applications,
    bestQuiz,
  };
}

export async function updateUserProgress(patch) {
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
  const sessionId = readJson(SESSION_KEY, null);
  if (!sessionId) return null;

  const users = readJson(USERS_KEY, []);
  const updatedUsers = users.map((u) => {
    if (u.id !== sessionId) return u;
    return {
      ...u,
      fullName: patch.fullName ?? u.fullName,
      phone: patch.phone ?? u.phone,
    };
  });

  writeJson(USERS_KEY, updatedUsers);
  const updated = updatedUsers.find((u) => u.id === sessionId);
  return sanitizeUser(updated);
}
