import { USE_REMOTE_DB } from './config';

const STORAGE_KEY = 'cybersec_anonymous_progress_v1';
const subscribers = new Set();

const DEFAULT_STATE = {
  streakDays: 0,
  bestStreak: 0,
  xp: 0,
  freezeAvailable: 1,
  freezeUsedDates: [],
  lastActiveDate: null,
  simulatedDayOffset: 0,
  activityDates: [],
  dailyCompletedDates: [],
  completedModules: [],
  bookmarks: [],
  studiedHygieneIds: [],
  passwordsChecked: 0,
  strongPasswordsFound: 0,
  cryptoUsed: false,
  quizCompletedCount: 0,
  ctfSolvedIds: [],
};

function formatLocalDate(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getLogicalDate(offsetDays = 0) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return formatLocalDate(d);
}

function diffDays(dateA, dateB) {
  const [ay, am, ad] = dateA.split('-').map(Number);
  const [by, bm, bd] = dateB.split('-').map(Number);
  const utcA = Date.UTC(ay, am - 1, ad);
  const utcB = Date.UTC(by, bm - 1, bd);
  return Math.round((utcB - utcA) / 86400000);
}

function addDays(dateStr, delta) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const obj = new Date(y, m - 1, d, 12, 0, 0, 0);
  obj.setDate(obj.getDate() + delta);
  return formatLocalDate(obj);
}

function normalizeStreakForDate(state, today) {
  if (!state.lastActiveDate) {
    return { ...state, completedToday: false };
  }

  const gap = diffDays(state.lastActiveDate, today);
  if (gap <= 0) {
    return { ...state, completedToday: true };
  }

  if (gap === 1) {
    return { ...state, completedToday: false };
  }

  // Пропущен 1 полный день (gap === 2): срабатывает 1 автоматическая заморозка стрика
  if (gap === 2 && state.streakDays > 0 && state.freezeAvailable > 0) {
    const missedDate = addDays(state.lastActiveDate, 1);
    const freezeUsedDates = state.freezeUsedDates.includes(missedDate)
      ? state.freezeUsedDates
      : [...state.freezeUsedDates, missedDate];
    return {
      ...state,
      freezeAvailable: state.freezeAvailable - 1,
      freezeUsedDates,
      lastActiveDate: missedDate,
      completedToday: false,
    };
  }

  return {
    ...state,
    streakDays: 0,
    freezeAvailable: 1,
    completedToday: false,
  };
}

function readRawState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function writeRawState(state) {
  if (USE_REMOTE_DB) {
    // Точка расширения для удалённой синхронизации обезличенного прогресса
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

function notifyAll(state) {
  subscribers.forEach((cb) => cb(state));
}

export function getProgressState() {
  const raw = readRawState();
  const today = getLogicalDate(raw.simulatedDayOffset || 0);
  const normalized = normalizeStreakForDate(raw, today);
  if (
    normalized.streakDays !== raw.streakDays ||
    normalized.freezeAvailable !== raw.freezeAvailable ||
    normalized.lastActiveDate !== raw.lastActiveDate
  ) {
    writeRawState(normalized);
  }
  return { ...normalized, today };
}

export function subscribeToProgress(callback) {
  subscribers.add(callback);
  return () => {
    subscribers.delete(callback);
  };
}

export function recordXpActivity(xpGain = 15, options = {}) {
  const current = getProgressState();
  const today = current.today;
  const alreadyCompletedToday = current.activityDates.includes(today);

  let nextStreak = current.streakDays;
  if (!alreadyCompletedToday) {
    if (current.lastActiveDate && diffDays(current.lastActiveDate, today) === 1) {
      nextStreak = current.streakDays + 1;
    } else {
      nextStreak = Math.max(1, current.streakDays === 0 ? 1 : current.streakDays + 1);
    }
  }

  const nextBest = Math.max(current.bestStreak, nextStreak);
  const nextActivityDates = alreadyCompletedToday
    ? current.activityDates
    : [...current.activityDates, today].slice(-60);

  const nextDailyDates =
    options.dailyChallengeDate && !current.dailyCompletedDates.includes(options.dailyChallengeDate)
      ? [...current.dailyCompletedDates, options.dailyChallengeDate]
      : current.dailyCompletedDates;

  const nextModules =
    options.moduleId && !current.completedModules.includes(options.moduleId)
      ? [...current.completedModules, options.moduleId]
      : current.completedModules;

  const nextState = {
    ...current,
    xp: current.xp + Math.max(0, xpGain),
    streakDays: nextStreak,
    bestStreak: nextBest,
    lastActiveDate: today,
    completedToday: true,
    activityDates: nextActivityDates,
    dailyCompletedDates: nextDailyDates,
    completedModules: nextModules,
  };

  writeRawState(nextState);
  notifyAll(nextState);
  return nextState;
}

export function simulateNextDay() {
  const raw = readRawState();
  const nextOffset = (raw.simulatedDayOffset || 0) + 1;
  const nextToday = getLogicalDate(nextOffset);
  const updated = normalizeStreakForDate({ ...raw, simulatedDayOffset: nextOffset }, nextToday);
  const withToday = { ...updated, today: nextToday };
  writeRawState(updated);
  notifyAll(withToday);
  return withToday;
}

export function updateAnonymousProgress(patch) {
  const current = getProgressState();
  const nextState = { ...current, ...patch };
  writeRawState(nextState);
  notifyAll(nextState);
  return nextState;
}

export function resetAnonymousProgress() {
  const fresh = { ...DEFAULT_STATE, today: getLogicalDate(0) };
  writeRawState(fresh);
  notifyAll(fresh);
  return fresh;
}

export function getWeekCalendar(state) {
  const today = state.today || getLogicalDate(state.simulatedDayOffset || 0);
  const [y, m, d] = today.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d, 12, 0, 0, 0);
  const dayOfWeek = dateObj.getDay(); // 0=Sun, 1=Mon
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = addDays(today, mondayOffset);

  const labels = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  const activeSet = new Set(state.activityDates || []);
  const frozenSet = new Set(state.freezeUsedDates || []);

  return labels.map((label, idx) => {
    const date = addDays(monday, idx);
    return {
      label,
      date,
      isToday: date === today,
      completed: activeSet.has(date),
      frozen: frozenSet.has(date),
    };
  });
}
