import { CTF_CHALLENGES } from '../data/ctfChallenges';
import { getAllCtfChallenges } from './adminTasksService';
import { USE_REMOTE_DB } from './config';

const GUEST_CTF_KEY = 'ec_cyber_ctf_solved_v1';

export async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text);
  const buffer = await window.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function getGuestSolvedCtfIds() {
  try {
    const raw = localStorage.getItem(GUEST_CTF_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGuestSolvedCtfIds(ids) {
  try {
    const unique = Array.from(new Set(ids));
    localStorage.setItem(GUEST_CTF_KEY, JSON.stringify(unique));
  } catch {
    // Игнорируем ошибку квоты
  }
}

export function calculateCtfPoints(solvedIds = []) {
  const set = new Set(solvedIds);
  return getAllCtfChallenges().reduce((sum, ch) => (set.has(ch.id) ? sum + ch.points : sum), 0);
}

export function getCtfRank(solvedCount) {
  if (solvedCount >= getAllCtfChallenges().length) return 'Мастер CTF';
  if (solvedCount >= 4) return 'Пентестер';
  if (solvedCount >= 2) return 'Аналитик';
  if (solvedCount >= 1) return 'Разведчик';
  return 'Новичок';
}

export async function verifyCtfFlag(challengeId, candidateFlag) {
  const challenge = getAllCtfChallenges().find((c) => c.id === challengeId);
  if (!challenge) {
    return { valid: false, status: 'not_found', message: 'Задание не найдено.' };
  }

  const trimmed = String(candidateFlag || '').trim();
  if (!trimmed) {
    return { valid: false, status: 'empty', message: 'Введите флаг в формате flag{...}' };
  }

  if (!/^flag\{.+\}$/.test(trimmed)) {
    return {
      valid: false,
      status: 'format',
      message: 'Ожидается строгий формат flag{...} (в нижнем регистре префикс flag).',
    };
  }

  const digest = await sha256Hex(trimmed);
  const valid = digest === challenge.flagSha256;

  return {
    valid,
    status: valid ? 'correct' : 'incorrect',
    digest,
    points: valid ? challenge.points : 0,
    message: valid
      ? `Флаг принят! Начислено +${challenge.points} pts.`
      : 'Неверный флаг. Проверьте регистр символов или откройте подсказку.',
  };
}
