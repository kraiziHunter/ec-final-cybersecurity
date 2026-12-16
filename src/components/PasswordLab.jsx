import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { COMMON_WEAK_PASSWORDS } from '../data/securityLab';

const PASSPHRASE_WORDS = [
  'amber', 'anchor', 'argon', 'atlas', 'aurora', 'beacon', 'binary', 'bison',
  'blizzard', 'boulder', 'bravo', 'cactus', 'canyon', 'carbon', 'cascade', 'cedar',
  'cipher', 'cobalt', 'comet', 'compass', 'copper', 'coral', 'cosmos', 'crater',
  'crimson', 'crystal', 'delta', 'desert', 'dragon', 'drift', 'echo', 'ember',
  'emerald', 'enigma', 'falcon', 'fiber', 'fjord', 'flint', 'forest', 'fortress',
  'frost', 'galaxy', 'garnet', 'geyser', 'glacier', 'granite', 'gravity', 'griffin',
  'harbor', 'hazard', 'helium', 'horizon', 'hunter', 'hydra', 'indigo', 'iron',
  'island', 'ivory', 'jaguar', 'jasper', 'jigsaw', 'juniper', 'kernel', 'krypton',
  'lagoon', 'lantern', 'laser', 'lava', 'legend', 'lemon', 'leopard', 'liberty',
  'lightning', 'lotus', 'lunar', 'lynx', 'magnet', 'mammoth', 'mantis', 'maple',
  'marble', 'matrix', 'meadow', 'mercury', 'meteor', 'mirage', 'monarch', 'monsoon',
  'mosaic', 'nebula', 'nectar', 'neon', 'neutron', 'nexus', 'nimbus', 'nomad',
  'nordic', 'nova', 'obsidian', 'ocean', 'octave', 'omega', 'onyx', 'opal',
  'orbit', 'orchid', 'orion', 'osprey', 'oxygen', 'paladin', 'panther', 'paradox',
  'pegasus', 'pelican', 'pepper', 'phantom', 'phoenix', 'photon', 'pioneer', 'pixel',
];

function evaluatePassword(pw) {
  if (!pw) {
    return {
      label: '[ НЕ ВВЕДЁН ]',
      pct: 0,
      fillColor: 'var(--border-color)',
      entropy: 0,
      crackTime: '—',
      checks: { len: false, caseMix: false, digits: false, symbols: false, notDict: true },
    };
  }

  let pool = 0;
  const hasLower = /[a-zа-я]/.test(pw);
  const hasUpper = /[A-ZА-Я]/.test(pw);
  const hasDigit = /[0-9]/.test(pw);
  const hasSymbol = /[^a-zA-Zа-яА-Я0-9]/.test(pw);

  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[а-я]/.test(pw)) pool += 33;
  if (/[А-Я]/.test(pw)) pool += 33;
  if (hasDigit) pool += 10;
  if (hasSymbol) pool += 33;

  const entropy = Math.round(pw.length * Math.log2(Math.max(pool, 1)));
  const combinations = Math.pow(Math.max(pool, 1), pw.length);
  const seconds = combinations / 1e10;

  let crackTime = '< 1 сек';
  if (seconds >= 3.15e10) crackTime = `${(seconds / 3.15e7).toExponential(1)} лет`;
  else if (seconds >= 3.15e7) crackTime = `${Math.round(seconds / 3.15e7)} лет`;
  else if (seconds >= 86400) crackTime = `${Math.round(seconds / 86400)} дн.`;
  else if (seconds >= 3600) crackTime = `${Math.round(seconds / 3600)} ч.`;
  else if (seconds >= 60) crackTime = `${Math.round(seconds / 60)} мин.`;
  else if (seconds >= 1) crackTime = `${Math.round(seconds)} сек.`;

  const lowerPw = pw.toLowerCase();
  const notDict = !COMMON_WEAK_PASSWORDS.some((weak) => lowerPw.includes(weak));

  const checks = {
    len: pw.length >= 12,
    caseMix: hasLower && hasUpper,
    digits: hasDigit,
    symbols: hasSymbol,
    notDict,
  };

  const passedCount = Object.values(checks).filter(Boolean).length;

  let label = '[ СЛАБЫЙ ]';
  let pct = 28;
  let fillColor = 'var(--mono-weak)';

  if (passedCount === 5 && entropy >= 70) {
    label = '[ НАДЁЖНЫЙ ]';
    pct = 100;
    fillColor = 'var(--mono-strong)';
  } else if (passedCount >= 3 && entropy >= 48) {
    label = '[ СРЕДНИЙ ]';
    pct = 64;
    fillColor = 'var(--mono-mid)';
  }

  return { label, pct, fillColor, entropy, crackTime, checks };
}

function generateCryptoPassword(length, options) {
  let lower = 'abcdefghijklmnopqrstuvwxyz';
  let upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let digits = '0123456789';
  const symbols = '!@#$%^&*_-+=';

  if (options.excludeAmbiguous) {
    lower = lower.replace(/[lo]/g, '');
    upper = upper.replace(/[IO]/g, '');
    digits = digits.replace(/[01]/g, '');
  }

  let charset = '';
  if (options.useLower) charset += lower;
  if (options.useUpper) charset += upper;
  if (options.useDigits) charset += digits;
  if (options.useSymbols) charset += symbols;
  if (!charset) charset = lower + digits;

  const randomValues = new Uint32Array(length);
  window.crypto.getRandomValues(randomValues);
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += charset[randomValues[i] % charset.length];
  }
  return out;
}

function generatePassphrase(wordCount, separator, capitalize, addNumber) {
  const randomValues = new Uint32Array(wordCount + 1);
  window.crypto.getRandomValues(randomValues);
  const words = [];
  for (let i = 0; i < wordCount; i += 1) {
    let word = PASSPHRASE_WORDS[randomValues[i] % PASSPHRASE_WORDS.length];
    if (capitalize) {
      word = word.charAt(0).toUpperCase() + word.slice(1);
    }
    words.push(word);
  }
  let phrase = words.join(separator);
  if (addNumber) {
    phrase += `${separator}${(randomValues[wordCount] % 90) + 10}`;
  }
  return phrase;
}

async function sha1HexUpper(text) {
  const bytes = new TextEncoder().encode(text);
  const buffer = await window.crypto.subtle.digest('SHA-1', bytes);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
}

export default function PasswordLab({ onPasswordChecked }) {
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [copied, setCopied] = useState(false);

  const [genMode, setGenMode] = useState('chars');
  const [genLength, setGenLength] = useState(16);
  const [useLower, setUseLower] = useState(true);
  const [useUpper, setUseUpper] = useState(true);
  const [useDigits, setUseDigits] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(true);

  const [wordCount, setWordCount] = useState(4);
  const [separator, setSeparator] = useState('-');
  const [capitalizeWords, setCapitalizeWords] = useState(true);
  const [addNumberSuffix, setAddNumberSuffix] = useState(true);

  const [hibpState, setHibpState] = useState({ status: 'idle', count: 0, prefix: '' });

  const analysis = useMemo(() => evaluatePassword(password), [password]);

  const handlePasswordChange = (val) => {
    setPassword(val);
    setHibpState({ status: 'idle', count: 0, prefix: '' });
    if (val.length >= 4 && onPasswordChecked) {
      onPasswordChecked(evaluatePassword(val).label === '[ НАДЁЖНЫЙ ]');
    }
  };

  const handleGenerate = () => {
    const pw =
      genMode === 'chars'
        ? generateCryptoPassword(genLength, {
            useLower,
            useUpper,
            useDigits,
            useSymbols,
            excludeAmbiguous,
          })
        : generatePassphrase(wordCount, separator, capitalizeWords, addNumberSuffix);

    setPassword(pw);
    setShowPw(true);
    setCopied(false);
    setHibpState({ status: 'idle', count: 0, prefix: '' });
    if (onPasswordChecked) {
      onPasswordChecked(evaluatePassword(pw).label === '[ НАДЁЖНЫЙ ]');
    }
  };

  const handleCopy = async () => {
    if (!password) return;
    await navigator.clipboard?.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleCheckHibp = async () => {
    if (!password) return;
    setHibpState({ status: 'loading', count: 0, prefix: '' });
    try {
      const hash = await sha1HexUpper(password);
      const prefix = hash.slice(0, 5);
      const suffix = hash.slice(5);
      const res = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);
      if (!res.ok) throw new Error('HIBP API unavailable');
      const body = await res.text();
      const match = body
        .split(/\r?\n/)
        .find((line) => line.split(':')[0]?.trim().toUpperCase() === suffix);
      const count = match ? Number.parseInt(match.split(':')[1], 10) || 0 : 0;
      setHibpState({ status: 'done', count, prefix });
    } catch {
      setHibpState({ status: 'error', count: 0, prefix: '' });
    }
  };

  const criteriaList = [
    { key: 'len', text: 'Длина не менее 12 символов', ok: analysis.checks.len },
    { key: 'caseMix', text: 'Строчные и заглавные буквы', ok: analysis.checks.caseMix },
    { key: 'digits', text: 'Содержит цифры (0–9)', ok: analysis.checks.digits },
    { key: 'symbols', text: 'Спецсимволы (!@#$%^&*)', ok: analysis.checks.symbols },
    { key: 'notDict', text: 'Нет популярных словарных слов', ok: analysis.checks.notDict },
  ];

  return (
    <div className="cyber-card rounded-xl p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-4">
        <div>
          <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Анализатор и генератор паролей
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Оценка энтропии, k-Anonymity проверка HIBP и генерация паролей/passphrase
          </p>
        </div>

        <span className="cyber-soft inline-flex items-center gap-1.5 rounded-md px-3 py-1 font-mono text-[11px] font-medium text-[var(--text-primary)]">
          <ShieldCheck className="h-3.5 w-3.5" />
          SHA-1 считается локально · Пароль не покидает браузер
        </span>
      </div>

      <div>
        <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
          <label htmlFor="pw-lab-input">Введите пароль для проверки</label>
          <span className="font-mono">Длина: {password.length} симв.</span>
        </div>

        <div className="relative mt-2 flex flex-wrap gap-2">
          <div className="relative w-full sm:w-auto sm:min-w-[220px] sm:flex-1">
            <input
              id="pw-lab-input"
              type={showPw ? 'text' : 'password'}
              value={password}
              onChange={(e) => handlePasswordChange(e.target.value)}
              placeholder="Введите или сгенерируйте пароль..."
              className="cyber-input w-full rounded-lg py-2.5 pr-10 pl-3.5 font-mono text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPw((prev) => !prev)}
              aria-label={showPw ? 'Скрыть пароль' : 'Показать пароль'}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            disabled={!password}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-mono text-xs disabled:opacity-40 cursor-pointer"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span className="hidden sm:inline">{copied ? 'Скопировано' : 'Копия'}</span>
          </button>

          <button
            type="button"
            onClick={handleCheckHibp}
            disabled={!password || hibpState.status === 'loading'}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-mono text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            <ShieldAlert className="h-4 w-4" />
            <span>
              {hibpState.status === 'loading' ? 'Проверка...' : 'Проверить утечки (HIBP)'}
            </span>
          </button>
        </div>

        {hibpState.status === 'done' && (
          <div className="cyber-soft mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg px-3.5 py-2.5 font-mono text-xs">
            <div className="flex items-center gap-2 text-[var(--text-primary)]">
              {hibpState.count > 0 ? (
                <AlertTriangle className="h-4 w-4 shrink-0" />
              ) : (
                <ShieldCheck className="h-4 w-4 shrink-0" />
              )}
              <span>
                {hibpState.count > 0
                  ? `[ УТЕЧКА ] Найден в базах Have I Been Pwned: ${hibpState.count.toLocaleString('ru-RU')} раз(а)`
                  : '[ ЧИСТО ] Совпадений в базе утечек HIBP не найдено'}
              </span>
            </div>
            <span className="text-[10px] text-[var(--text-muted)]">
              k-Anonymity префикс: {hibpState.prefix}...
            </span>
          </div>
        )}

        {hibpState.status === 'error' && (
          <div className="cyber-soft mt-2.5 rounded-lg px-3.5 py-2 font-mono text-xs text-[var(--text-secondary)]">
            Не удалось обратиться к API Have I Been Pwned (проверьте сеть или попробуйте позже).
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="cyber-soft rounded-lg p-3.5 md:col-span-2">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="text-[var(--text-secondary)]">
              Статус: <strong className="text-[var(--text-primary)]">{analysis.label}</strong>
            </span>
            <span className="font-semibold text-[var(--text-primary)]">
              {analysis.entropy} бит энтропии
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[var(--border-color)]">
            <div
              className="h-full transition-all duration-300"
              style={{ width: `${analysis.pct}%`, backgroundColor: analysis.fillColor }}
            />
          </div>
        </div>

        <div className="cyber-soft rounded-lg p-3.5">
          <div className="text-[11px] text-[var(--text-muted)]">Время подбора (GPU 10B/с)</div>
          <div className="mt-1 font-mono text-base font-bold text-[var(--text-primary)]">
            {analysis.crackTime}
          </div>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Живой чек-лист критериев
          </div>
          {criteriaList.map((item) => (
            <div
              key={item.key}
              className="cyber-soft flex items-center gap-2 rounded-md px-3 py-2 text-xs"
            >
              {item.ok ? (
                <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
              ) : (
                <X className="h-3.5 w-3.5 shrink-0 text-red-500" />
              )}
              <span
                className={
                  item.ok
                    ? 'font-medium text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)]'
                }
              >
                {item.text}
              </span>
            </div>
          ))}
        </div>

        <div className="cyber-soft flex flex-col justify-between rounded-lg p-4 space-y-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--text-primary)]">
                <KeyRound className="h-4 w-4" />
                <span>Криптогенератор (CSPRNG)</span>
              </div>

              <div className="flex gap-1 font-mono text-[11px]">
                <button
                  type="button"
                  onClick={() => setGenMode('chars')}
                  className={`rounded px-2.5 py-1 cursor-pointer ${
                    genMode === 'chars' ? 'btn-primary' : 'btn-secondary'
                  }`}
                >
                  Символы
                </button>
                <button
                  type="button"
                  onClick={() => setGenMode('passphrase')}
                  className={`rounded px-2.5 py-1 cursor-pointer ${
                    genMode === 'passphrase' ? 'btn-primary' : 'btn-secondary'
                  }`}
                >
                  Passphrase
                </button>
              </div>
            </div>

            {genMode === 'chars' ? (
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between font-mono text-xs text-[var(--text-primary)]">
                    <span>Длина пароля</span>
                    <span className="font-semibold">{genLength} символов</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={32}
                    value={genLength}
                    onChange={(e) => setGenLength(Number(e.target.value))}
                    style={{ accentColor: 'var(--text-primary)' }}
                    className="mt-2 w-full cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-[var(--text-secondary)]">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useUpper}
                      onChange={(e) => setUseUpper(e.target.checked)}
                    />
                    <span>Заглавные (A-Z)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useLower}
                      onChange={(e) => setUseLower(e.target.checked)}
                    />
                    <span>Строчные (a-z)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useDigits}
                      onChange={(e) => setUseDigits(e.target.checked)}
                    />
                    <span>Цифры (0-9)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useSymbols}
                      onChange={(e) => setUseSymbols(e.target.checked)}
                    />
                    <span>Символы (!@#$)</span>
                  </label>
                </div>

                <label className="flex items-center gap-2 text-xs text-[var(--text-primary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={excludeAmbiguous}
                    onChange={(e) => setExcludeAmbiguous(e.target.checked)}
                  />
                  <span>Исключить похожие символы (0 / O / 1 / l / I)</span>
                </label>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between font-mono text-xs text-[var(--text-primary)]">
                    <span>Количество слов</span>
                    <span className="font-semibold">{wordCount} слова</span>
                  </div>
                  <input
                    type="range"
                    min={3}
                    max={8}
                    value={wordCount}
                    onChange={(e) => setWordCount(Number(e.target.value))}
                    style={{ accentColor: 'var(--text-primary)' }}
                    className="mt-2 w-full cursor-pointer"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
                  <span>Разделитель:</span>
                  {['-', '_', '.', ' '].map((sep) => (
                    <button
                      key={sep}
                      type="button"
                      onClick={() => setSeparator(sep)}
                      className={`rounded px-2 py-0.5 font-mono cursor-pointer ${
                        separator === sep ? 'btn-primary' : 'btn-secondary'
                      }`}
                    >
                      {sep === ' ' ? 'пробел' : sep}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-4 text-xs text-[var(--text-secondary)]">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={capitalizeWords}
                      onChange={(e) => setCapitalizeWords(e.target.checked)}
                    />
                    <span>С заглавной буквы</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={addNumberSuffix}
                      onChange={(e) => setAddNumberSuffix(e.target.checked)}
                    />
                    <span>Добавить число</span>
                  </label>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            className="btn-primary inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>
              {genMode === 'chars' ? 'Сгенерировать пароль' : 'Сгенерировать passphrase'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
