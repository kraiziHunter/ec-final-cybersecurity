import { USE_REMOTE_DB } from './config';

const QUIZ_STORAGE_KEY = 'ec_cyber_phishing_best_v1';

export async function saveQuizScore(score, total) {
  const percentage = Math.round((score / total) * 100);
  const entry = {
    score,
    total,
    percentage,
    savedAt: new Date().toISOString(),
  };

  if (USE_REMOTE_DB) {
    // Точка интеграции с облачной БД
    return entry;
  }

  try {
    const prev = await getBestScore();
    if (!prev || percentage >= prev.percentage) {
      localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(entry));
    }
  } catch {
    // Игнорируем ошибку квоты
  }

  return entry;
}

export async function getBestScore() {
  if (USE_REMOTE_DB) {
    return null;
  }

  try {
    const raw = localStorage.getItem(QUIZ_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
