import { doc, getDoc, setDoc } from 'firebase/firestore';
import { USE_REMOTE_DB } from './config';
import { auth, db } from './firebase';

const QUIZ_STORAGE_KEY = 'ec_cyber_phishing_best_v1';

export async function saveQuizScore(score, total) {
  const percentage = Math.round((score / total) * 100);
  const entry = {
    score,
    total,
    percentage,
    savedAt: new Date().toISOString(),
  };

  if (USE_REMOTE_DB && db && auth?.currentUser) {
    try {
      const scoreRef = doc(db, 'quiz_scores', auth.currentUser.uid);
      const snap = await getDoc(scoreRef);
      const existing = snap.exists() ? snap.data() : null;

      if (!existing || entry.percentage >= existing.percentage) {
        await setDoc(scoreRef, entry);
      }
      return entry;
    } catch {
      // Fallback to localStorage below if Firestore write fails
    }
  }

  try {
    const existing = await getBestScore();
    if (!existing || entry.percentage >= existing.percentage) {
      localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(entry));
    }
  } catch {
    // Ignore storage errors
  }

  return entry;
}

export async function getBestScore() {
  if (USE_REMOTE_DB && db && auth?.currentUser) {
    try {
      const scoreRef = doc(db, 'quiz_scores', auth.currentUser.uid);
      const snap = await getDoc(scoreRef);
      if (snap.exists()) {
        return snap.data();
      }
    } catch {
      // Fallback to localStorage below
    }
  }

  try {
    const raw = localStorage.getItem(QUIZ_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
