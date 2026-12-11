import { useMemo, useState } from 'react';
import { Check, Copy, Eye, EyeOff, KeyRound, RefreshCw, ShieldCheck, X } from 'lucide-react';
import { COMMON_WEAK_PASSWORDS } from '../data/securityLab';

function evaluatePassword(pw) {
  if (!pw) {
    return {
      label: 'Не введён',
      pct: 0,
      color: 'var(--text-secondary)',
      barColor: 'var(--border-subtle)',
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

  let label = 'Слабый';
  let pct = 28;
  let color = 'var(--status-danger)';
  let barColor = 'var(--status-danger)';

  if (passedCount === 5 && entropy >= 70) {
    label = 'Надёжный';
    pct = 100;
    color = 'var(--status-ok)';
    barColor = 'var(--status-ok)';
  } else if (passedCount >= 3 && entropy >= 48) {
    label = 'Средний';
    pct = 64;
    color = 'var(--status-warn)';
    barColor = 'var(--status-warn)';
  }

  return { label, pct, color, barColor, entropy, crackTime, checks };
}

function generateCryptoPassword(length) {
  const charset =
    'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*_-+=';
  const randomValues = new Uint32Array(length);
  window.crypto.getRandomValues(randomValues);
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += charset[randomValues[i] % charset.length];
  }
  return out;
}

export default function PasswordLab({ onPasswordChecked }) {
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [genLength, setGenLength] = useState(16);
  const [copied, setCopied] = useState(false);

  const analysis = useMemo(() => evaluatePassword(password), [password]);

  const handlePasswordChange = (val) => {
    setPassword(val);
    if (val.length >= 4 && onPasswordChecked) {
      onPasswordChecked(evaluatePassword(val).label === 'Надёжный');
    }
  };

  const handleGenerate = () => {
    const pw = generateCryptoPassword(genLength);
    setPassword(pw);
    setShowPw(true);
    setCopied(false);
    if (onPasswordChecked) {
      onPasswordChecked(evaluatePassword(pw).label === 'Надёжный');
    }
  };

  const handleCopy = async () => {
    if (!password) return;
    await navigator.clipboard?.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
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
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Анализатор и генератор паролей
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Оценка энтропии, времени перебора и криптостойкая генерация (CSPRNG)
          </p>
        </div>

        <span
          style={{
            backgroundColor: 'var(--status-ok-soft)',
            color: 'var(--status-ok)',
            borderColor: 'var(--status-ok)',
          }}
          className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1 font-mono text-[11px] font-medium"
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          Локальная проверка в браузере. Пароль никуда не отправляется
        </span>
      </div>

      <div>
        <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
          <label htmlFor="pw-lab-input">Введите пароль для проверки</label>
          <span className="font-mono">Длина: {password.length} симв.</span>
        </div>

        <div className="relative mt-2 flex gap-2">
          <div className="relative flex-1">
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
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-soft)] px-3 py-2 font-mono text-xs text-[var(--text-primary)] hover:border-[var(--accent)] disabled:opacity-40 cursor-pointer"
          >
            {copied ? (
              <Check className="h-4 w-4 text-[var(--status-ok)]" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">{copied ? 'Скопировано' : 'Копия'}</span>
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="cyber-soft rounded-lg p-3.5 md:col-span-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--text-secondary)]">
              Надёжность: <strong style={{ color: analysis.color }}>{analysis.label}</strong>
            </span>
            <span className="font-mono font-medium text-[var(--accent)]">
              {analysis.entropy} бит энтропии
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
            <div
              className="h-full transition-all duration-300"
              style={{ width: `${analysis.pct}%`, backgroundColor: analysis.barColor }}
            />
          </div>
        </div>

        <div className="cyber-soft rounded-lg p-3.5">
          <div className="text-[11px] text-[var(--text-secondary)]">Время подбора (GPU 10B/с)</div>
          <div className="mt-1 font-mono text-base font-bold text-[var(--text-primary)]">
            {analysis.crackTime}
          </div>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
            Живой чек-лист критериев
          </div>
          {criteriaList.map((item) => (
            <div
              key={item.key}
              className="cyber-soft flex items-center gap-2 rounded-md px-3 py-2 text-xs"
            >
              {item.ok ? (
                <Check className="h-3.5 w-3.5 shrink-0 text-[var(--status-ok)]" />
              ) : (
                <X className="h-3.5 w-3.5 shrink-0 text-[var(--status-danger)]" />
              )}
              <span
                className={
                  item.ok ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
                }
              >
                {item.text}
              </span>
            </div>
          ))}
        </div>

        <div className="cyber-soft flex flex-col justify-between rounded-lg p-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--accent)]">
              <KeyRound className="h-4 w-4" />
              <span>Криптогенератор паролей</span>
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Использует{' '}
              <code className="font-semibold text-[var(--text-primary)]">
                window.crypto.getRandomValues()
              </code>
            </p>

            <div className="mt-4">
              <div className="flex items-center justify-between font-mono text-xs text-[var(--text-primary)]">
                <span>Длина пароля</span>
                <span className="font-semibold text-[var(--accent)]">{genLength} символов</span>
              </div>
              <input
                type="range"
                min={8}
                max={32}
                value={genLength}
                onChange={(e) => setGenLength(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--accent)] cursor-pointer"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Сгенерировать пароль</span>
          </button>
        </div>
      </div>
    </div>
  );
}
