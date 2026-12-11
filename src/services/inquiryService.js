import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { getFirebaseServices } from './firebase';

/**
 * Переключатель режима работы:
 * false — локальный режим (localStorage, работает сразу без ключей Firebase);
 * true  — live Cloud Firestore (коллекции applicant_questions и quiz_scores).
 */
export const USE_FIREBASE = false;

const QUESTIONS_KEY = 'ec_cyber_applicant_questions';
const QUIZ_SCORES_KEY = 'ec_cyber_quiz_scores';

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Игнорируем ошибку квоты в режиме инкогнито
  }
}

export const inquiryService = {
  async submitQuestion(data) {
    const record = {
      name: data.name,
      contact: data.contact,
      topic: data.topic,
      message: data.message,
      createdAt: new Date().toISOString(),
    };

    if (USE_FIREBASE) {
      const { auth, db } = getFirebaseServices();
      const uid = auth.currentUser?.uid || 'anonymous';
      const docRef = await addDoc(collection(db, 'applicant_questions'), {
        ...record,
        uid,
        createdAt: serverTimestamp(),
      });
      return { id: docRef.id, ...record };
    }

    const existing = readLocal(QUESTIONS_KEY, []);
    const created = { id: `Q-${Date.now().toString(36).toUpperCase()}`, ...record };
    writeLocal(QUESTIONS_KEY, [created, ...existing]);
    return created;
  },

  async getQuestions() {
    if (USE_FIREBASE) {
      const { auth, db } = getFirebaseServices();
      const uid = auth.currentUser?.uid;
      if (!uid) return [];
      const q = query(
        collection(db, 'applicant_questions'),
        where('uid', '==', uid),
        orderBy('createdAt', 'desc')
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAt: d.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      }));
    }

    return readLocal(QUESTIONS_KEY, []);
  },

  async saveQuizScore(score, total) {
    const entry = {
      score,
      total,
      percentage: Math.round((score / total) * 100),
      completedAt: new Date().toISOString(),
    };

    if (USE_FIREBASE) {
      const { auth, db } = getFirebaseServices();
      const uid = auth.currentUser?.uid;
      if (uid) {
        await addDoc(collection(db, 'quiz_scores'), {
          ...entry,
          uid,
          completedAt: serverTimestamp(),
        });
      }
      return entry;
    }

    const existing = readLocal(QUIZ_SCORES_KEY, []);
    writeLocal(QUIZ_SCORES_KEY, [entry, ...existing.slice(0, 9)]);
    return entry;
  },

  getBestQuizScore() {
    const scores = readLocal(QUIZ_SCORES_KEY, []);
    if (scores.length === 0) return null;
    return scores.reduce((best, cur) => (cur.percentage > best.percentage ? cur : best), scores[0]);
  },
};
