import { CTF_CHALLENGES } from '../data/ctfChallenges';
import { DAILY_CHALLENGES } from '../data/dailyChallenges';

const CUSTOM_CTF_KEY = 'cybersec_admin_ctf_v1';
const CUSTOM_DAILY_KEY = 'cybersec_admin_daily_v1';
const CUSTOM_PRESETS_KEY = 'cybersec_admin_presets_v1';

const subscribers = new Set();

export const DEFAULT_CTF_PRESETS = [
  {
    id: 'preset-ctf-b64',
    buttonLabel: 'Шаблон: Base64 Заголовок',
    code: 'DEC-02',
    category: 'Decode',
    difficulty: 'Легко',
    points: 100,
    title: 'Скрытый токен в X-Debug-Key',
    description:
      'В ответе сервера обнаружен заголовок X-Debug-Key в формате Base64. Декодируйте строку в Cyber Lab и найдите флаг формата flag{...}.',
    artifactLabel: 'HTTP-заголовок X-Debug-Key',
    artifact: 'X-Debug-Key: ZmxhZ3tiNHMzNjRfYWRtMW5fdDRza30=',
    flag: 'flag{b4s364_adm1n_t4sk}',
    hint: 'Скопируйте строку после "X-Debug-Key: " и вставьте в декодер Base64 в Cyber Lab.',
  },
  {
    id: 'preset-ctf-log',
    buttonLabel: 'Шаблон: Утечка в логе',
    code: 'FOR-02',
    category: 'Forensics / Logs',
    difficulty: 'Средне',
    points: 150,
    title: 'Подозрительный запрос в access.log',
    description:
      'Аналитик SOC выгрузил фрагмент лога веб-сервера. Найдите параметр с флагом, который злоумышленник передал в GET-запросе.',
    artifactLabel: 'Фрагмент nginx access.log',
    artifact:
      '192.168.10.45 - - [14/Dec/2026:16:05:12 +0600] "GET /login?debug=flag{l0g_hunt3r_2026} HTTP/1.1" 200 512',
    flag: 'flag{l0g_hunt3r_2026}',
    hint: 'Посмотрите на query-параметр debug= в строке GET-запроса.',
  },
  {
    id: 'preset-ctf-hex',
    buttonLabel: 'Шаблон: Hex-строка',
    code: 'CRY-02',
    category: 'Crypto',
    difficulty: 'Легко',
    points: 120,
    title: 'Перехват в шестнадцатеричном виде',
    description:
      'Дамп памяти содержит ASCII-строку, записанную в Hex. Переведите Hex в текст и сдайте флаг.',
    artifactLabel: 'Hex-дамп буфера',
    artifact: '66 6c 61 67 7b 68 33 78 5f 64 33 63 30 64 33 7d',
    flag: 'flag{h3x_d3c0d3}',
    hint: 'Каждые два символа (например, 66 = "f", 6c = "l") представляют один ASCII-символ.',
  },
];

export const DEFAULT_DAILY_PRESETS = [
  {
    id: 'preset-daily-xss',
    buttonLabel: 'Шаблон: XSS-уязвимость',
    category: 'Web Security',
    title: 'Защита от Stored XSS',
    prompt: 'Какой способ надёжнее всего защищает React-интерфейс от XSS при выводе текста пользователя?',
    code: '<div>{userComment}</div>',
    options: [
      'Использовать dangerouslySetInnerHTML без очистки',
      'Обычный рендер в JSX {userComment} с автоэкранированием',
      'Сохранять комментарий в document.cookie',
      'Отключить Content-Security-Policy',
    ],
    correctIndex: 1,
    explanation:
      'React по умолчанию экранирует значения внутри JSX {userComment}, превращая <script> в безопасный текст.',
    xp: 25,
  },
  {
    id: 'preset-daily-port',
    buttonLabel: 'Шаблон: Сетевые порты',
    category: 'Network Security',
    title: 'Определи сервис по порту 22/tcp',
    prompt: 'Какой протокол по умолчанию работает на порту 22/tcp и требует защиты от брутфорса?',
    code: 'PORT   STATE SERVICE\n22/tcp open  ssh',
    options: ['HTTP', 'FTP', 'SSH', 'DNS'],
    correctIndex: 2,
    explanation: 'Порт 22/tcp стандартно используется протоколом SSH для удалённого управления сервером.',
    xp: 25,
  },
];

function readArray(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeArray(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
  notify();
}

function notify() {
  const snapshot = getAdminTasksSnapshot();
  subscribers.forEach((cb) => cb(snapshot));
}

export async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text.trim());
  const buf = await window.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function getCustomCtfChallenges() {
  return readArray(CUSTOM_CTF_KEY);
}

export function getCustomDailyChallenges() {
  return readArray(CUSTOM_DAILY_KEY);
}

export function getCustomPresets() {
  return readArray(CUSTOM_PRESETS_KEY);
}

export function getAllCtfChallenges() {
  return [...CTF_CHALLENGES, ...getCustomCtfChallenges()];
}

export function getAllDailyChallenges() {
  return [...getCustomDailyChallenges(), ...DAILY_CHALLENGES];
}

export function getAdminTasksSnapshot() {
  return {
    customCtf: getCustomCtfChallenges(),
    customDaily: getCustomDailyChallenges(),
    customPresets: getCustomPresets(),
  };
}

export function subscribeToAdminTasks(cb) {
  subscribers.add(cb);
  return () => subscribers.delete(cb);
}

export async function addCustomCtfChallenge(input) {
  const flagSha256 = await sha256Hex(input.flag);
  const item = {
    id: `ctf-custom-${Date.now().toString(36)}`,
    code: (input.code || 'ADM-01').trim().toUpperCase(),
    category: input.category || 'Decode',
    difficulty: input.difficulty || 'Легко',
    points: Number(input.points) || 100,
    title: input.title.trim(),
    description: input.description.trim(),
    artifactLabel: (input.artifactLabel || 'Артефакт задания').trim(),
    artifact: input.artifact.trim(),
    hints: input.hint?.trim() ? [input.hint.trim()] : ['Проанализируйте артефакт с помощью инструментов Cyber Lab.'],
    toolLink: { to: '/cyber-lab', label: 'Открыть Cyber Lab' },
    flagSha256,
    isCustom: true,
    createdAt: new Date().toISOString(),
  };

  const current = getCustomCtfChallenges();
  writeArray(CUSTOM_CTF_KEY, [item, ...current]);
  return item;
}

export function deleteCustomCtfChallenge(id) {
  const next = getCustomCtfChallenges().filter((c) => c.id !== id);
  writeArray(CUSTOM_CTF_KEY, next);
}

export function addCustomDailyChallenge(input) {
  const item = {
    id: `dc-custom-${Date.now().toString(36)}`,
    category: (input.category || 'Cyber Lab').trim(),
    title: input.title.trim(),
    prompt: input.prompt.trim(),
    code: (input.code || '').trim(),
    options: input.options.map((o) => o.trim()),
    correctIndex: Number(input.correctIndex) || 0,
    explanation: (input.explanation || 'Верный ответ подтверждён администратором.').trim(),
    xp: Number(input.xp) || 25,
    isCustom: true,
    createdAt: new Date().toISOString(),
  };

  const current = getCustomDailyChallenges();
  writeArray(CUSTOM_DAILY_KEY, [item, ...current]);
  return item;
}

export function deleteCustomDailyChallenge(id) {
  const next = getCustomDailyChallenges().filter((c) => c.id !== id);
  writeArray(CUSTOM_DAILY_KEY, next);
}

export function saveCustomPreset(type, buttonLabel, payload) {
  const item = {
    id: `preset-${Date.now().toString(36)}`,
    type,
    buttonLabel: buttonLabel.trim(),
    payload,
  };
  const current = getCustomPresets();
  writeArray(CUSTOM_PRESETS_KEY, [item, ...current]);
  return item;
}

export function deleteCustomPreset(id) {
  const next = getCustomPresets().filter((p) => p.id !== id);
  writeArray(CUSTOM_PRESETS_KEY, next);
}
