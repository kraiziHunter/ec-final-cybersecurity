import { useMemo, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Lock, ShieldAlert, ShieldCheck } from 'lucide-react';

function analyzePassword(pw) {
  if (!pw) {
    return {
      level: 'Пусто',
      width: '0%',
      barColor: 'bg-[#E2E6EC]',
      textColor: 'text-[#4B5563]',
      entropy: 0,
      crackTime: '—',
      tips: ['Введите пароль, чтобы увидеть расчёт стойкости и рекомендации.'],
    };
  }

  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[а-я]/.test(pw)) pool += 33;
  if (/[А-Я]/.test(pw)) pool += 33;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^a-zA-Zа-яА-Я0-9]/.test(pw)) pool += 33;

  const entropy = Math.round(pw.length * Math.log2(Math.max(pool, 1)));
  const combinations = Math.pow(Math.max(pool, 1), pw.length);
  const seconds = combinations / 1e10;

  let crackTime = 'меньше секунды';
  if (seconds >= 3.15e10) crackTime = `${(seconds / 3.15e7).toExponential(1)} лет`;
  else if (seconds >= 3.15e7) crackTime = `${Math.round(seconds / 3.15e7)} лет`;
  else if (seconds >= 86400) crackTime = `${Math.round(seconds / 86400)} дн.`;
  else if (seconds >= 3600) crackTime = `${Math.round(seconds / 3600)} ч.`;
  else if (seconds >= 60) crackTime = `${Math.round(seconds / 60)} мин.`;
  else if (seconds >= 1) crackTime = `${Math.round(seconds)} сек.`;

  const tips = [];
  if (pw.length < 12) tips.push('Увеличьте длину минимум до 12 символов.');
  if (!/[A-ZА-Я]/.test(pw) || !/[a-zа-я]/.test(pw)) {
    tips.push('Используйте одновременно заглавные и строчные буквы.');
  }
  if (!/[0-9]/.test(pw)) tips.push('Добавьте цифры.');
  if (!/[^a-zA-Zа-яА-Я0-9]/.test(pw)) tips.push('Добавьте спецсимволы (!, #, @, _).');
  if (/(1234|qwerty|password|admin|пароль)/i.test(pw)) {
    tips.push('Избегайте словарных слов и простых клавиатурных комбинаций.');
  }

  if (entropy >= 75 && tips.length === 0) {
    return {
      level: 'Надёжный',
      width: '100%',
      barColor: 'bg-[#15803D]',
      textColor: 'text-[#15803D]',
      entropy,
      crackTime,
      tips: ['Отличный результат: пароль устойчив к перебору по словарю и маске.'],
    };
  }

  if (entropy >= 50) {
    return {
      level: 'Средний',
      width: '62%',
      barColor: 'bg-[#D97706]',
      textColor: 'text-[#D97706]',
      entropy,
      crackTime,
      tips: tips.length ? tips : ['Добавьте ещё пару символов для максимальной защиты.'],
    };
  }

  return {
    level: 'Слабый',
    width: '28%',
    barColor: 'bg-[#DC2626]',
    textColor: 'text-[#DC2626]',
    entropy,
    crackTime,
    tips,
  };
}

export default function PasswordChecker() {
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);

  const result = useMemo(() => analyzePassword(password), [password]);

  return (
    <div className="card-elevated rounded-xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E6EC] pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-xs font-semibold text-[#0F766E]">
            <Lock className="h-3.5 w-3.5" />
            Обязательная лаборатория
          </span>
          <h3 className="mt-1.5 font-display text-xl font-bold text-[#111827]">
            Проверка надёжности пароля
          </h3>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E6EC] bg-[#EDF1F5] px-3 py-1.5 text-xs font-medium text-[#1E3A5F]">
          <ShieldCheck className="h-4 w-4 text-[#0F766E]" />
          Пароль проверяется локально в браузере и никуда не отправляется
        </span>
      </div>

      <div className="mt-5">
        <label htmlFor="password-meter" className="block text-sm font-medium text-[#111827]">
          Введите пароль или фразу для проверки
        </label>
        <div className="relative mt-2">
          <input
            id="password-meter"
            type={visible ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Например: Kiber!Zashita#2026"
            className="w-full rounded-lg border border-[#E2E6EC] bg-[#F6F7F9] py-3 pr-11 pl-4 font-mono text-sm text-[#111827] placeholder:text-[#4B5563]/60 focus:border-[#0F766E] focus:bg-[#FFFFFF] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'}
            className="absolute top-1/2 right-3 -translate-y-1/2 text-[#4B5563] hover:text-[#111827] cursor-pointer"
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        {/* Шкала надёжности */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#4B5563]">
              Уровень защиты:{' '}
              <strong className={result.textColor}>{result.level}</strong>
            </span>
            <span className="font-mono text-xs text-[#4B5563]">
              Энтропия: {result.entropy} бит
            </span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#EDF1F5]">
            <div
              className={`h-full rounded-full transition-all duration-300 ${result.barColor}`}
              style={{ width: result.width }}
            />
          </div>
        </div>

        {/* Показатели */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E2E6EC] bg-[#F6F7F9] p-3">
            <div className="text-xs text-[#4B5563]">Оценка времени перебора (GPU)</div>
            <div className="mt-0.5 font-mono text-base font-semibold text-[#111827]">
              {result.crackTime}
            </div>
          </div>
          <div className="rounded-lg border border-[#E2E6EC] bg-[#F6F7F9] p-3">
            <div className="text-xs text-[#4B5563]">Длина пароля</div>
            <div className="mt-0.5 font-mono text-base font-semibold text-[#111827]">
              {password.length} символов
            </div>
          </div>
        </div>

        {/* Рекомендации */}
        <ul className="mt-4 space-y-2">
          {result.tips.map((tip, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 rounded-lg bg-[#EDF1F5] px-3.5 py-2.5 text-sm text-[#111827]"
            >
              {result.level === 'Надёжный' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
              ) : (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
              )}
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
