import { useMemo, useState } from 'react';
import { Check, Copy, Eye, EyeOff, KeyRound, RefreshCw, ShieldCheck, X } from 'lucide-react';
import { COMMON_WEAK_PASSWORDS } from '../data/securityLab';

function evaluatePassword(pw) {
  if (!pw) {
    return {
      label: 'Не введён',
      pct: 0,
      barColor: 'bg-white/10',
      textColor: 'text-[#9CA3AF]',
      entropy: 0,
      crackTime: '—',
      checks: {
        len: false,
        caseMix: false,
        digits: false,
        symbols: false,
        notDict: true,
      },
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
  let barColor = 'bg-[#EF4444]';
  let textColor = 'text-[#EF4444]';

  if (passedCount === 5 && entropy >= 70) {
    label = 'Надёжный';
    pct = 100;
    barColor = 'bg-[#10B981]';
    textColor = 'text-[#10B981]';
  } else if (passedCount >= 3 && entropy >= 48) {
    label = 'Средний';
    pct = 64;
    barColor = 'bg-[#F59E0B]';
    textColor = 'text-[#F59E0B]';
  }

  return { label, pct, barColor, textColor, entropy, crackTime, checks };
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

export default function PasswordLab() {
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [genLength, setGenLength] = useState(16);
  const [copied, setCopied] = useState(false);

  const analysis = useMemo(() => evaluatePassword(password), [password]);

  const handleGenerate = () => {
    setPassword(generateCryptoPassword(genLength));
    setShowPw(true);
    setCopied(false);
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
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <h3 className="font-display text-lg font-bold text-[#F3F4F6]">
            Анализатор и генератор паролей
          </h3>
          <p className="text-xs text-[#9CA3AF]">
            Оценка энтропии, времени перебора и криптостойкая генерация (CSPRNG)
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-md border border-[#10B981]/30 bg-[#10B981]/10 px-3 py-1 font-mono text-[11px] text-[#10B981]">
          <ShieldCheck className="h-3.5 w-3.5" />
          Локальная проверка в браузере. Пароль никуда не отправляется
        </span>
      </div>

      {/* Поле ввода */}
      <div>
        <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
          <label htmlFor="pw-lab-input">Введите пароль для проверки</label>
          <span className="font-mono">Длина: {password.length} симв.</span>
        </div>

        <div className="relative mt-2 flex gap-2">
          <div className="relative flex-1">
            <input
              id="pw-lab-input"
              type={showPw ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Введите или сгенерируйте пароль..."
              className="w-full rounded-lg border border-white/10 bg-[#0B0F17] py-2.5 pr-10 pl-3.5 font-mono text-sm text-[#F3F4F6] placeholder:text-[#9CA3AF]/50 focus:border-[#10B981] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPw((prev) => !prev)}
              aria-label={showPw ? 'Скрыть пароль' : 'Показать пароль'}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-[#9CA3AF] hover:text-[#F3F4F6] cursor-pointer"
            >
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            disabled={!password}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-[#F3F4F6] hover:border-[#06B6D4] disabled:opacity-40 cursor-pointer"
          >
            {copied ? <Check className="h-4 w-4 text-[#10B981]" /> : <Copy className="h-4 w-4" />}
            <span className="hidden sm:inline">{copied ? 'Скопировано' : 'Копия'}</span>
          </button>
        </div>
      </div>

      {/* Шкала и метрики */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-white/10 bg-[#0B0F17] p-3.5 md:col-span-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#9CA3AF]">
              Надёжность: <strong className={analysis.textColor}>{analysis.label}</strong>
            </span>
            <span className="font-mono text-[#06B6D4]">{analysis.entropy} бит энтропии</span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full transition-all duration-300 ${analysis.barColor}`}
              style={{ width: `${analysis.pct}%` }}
            />
          </div>
        </div>

        <div className="rounded-lg border border-white/10 bg-[#0B0F17] p-3.5">
          <div className="text-[11px] text-[#9CA3AF]">Время подбора (GPU 10B/с)</div>
          <div className="mt-1 font-mono text-base font-bold text-[#F3F4F6]">
            {analysis.crackTime}
          </div>
        </div>
      </div>

      {/* Чек-лист критериев + Генератор */}
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#9CA3AF]">
            Живой чек-лист критериев
          </div>
          {criteriaList.map((item) => (
            <div
              key={item.key}
              className="flex items-center gap-2 rounded-md border border-white/5 bg-[#0B0F17] px-3 py-2 text-xs"
            >
              {item.ok ? (
                <Check className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
              ) : (
                <X className="h-3.5 w-3.5 shrink-0 text-[#EF4444]" />
              )}
              <span className={item.ok ? 'text-[#F3F4F6]' : 'text-[#9CA3AF]'}>{item.text}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col justify-between rounded-lg border border-white/10 bg-[#0B0F17] p-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#06B6D4]">
              <KeyRound className="h-4 w-4" />
              <span>Криптогенератор паролей</span>
            </div>
            <p className="mt-1 text-xs text-[#9CA3AF]">
              Использует <code className="text-[#F3F4F6]">window.crypto.getRandomValues()</code>
            </p>

            <div className="mt-4">
              <div className="flex items-center justify-between font-mono text-xs text-[#F3F4F6]">
                <span>Длина пароля</span>
                <span className="text-[#10B981]">{genLength} символов</span>
              </div>
              <input
                type="range"
                min={8}
                max={32}
                value={genLength}
                onChange={(e) => setGenLength(Number(e.target.value))}
                className="mt-2 w-full accent-[#10B981] cursor-pointer"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#10B981] px-4 py-2.5 text-xs font-semibold text-[#0B0F17] hover:bg-[#059669] transition-colors cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Сгенерировать пароль</span>
          </button>
        </div>
      </div>
    </div>
  );
}
