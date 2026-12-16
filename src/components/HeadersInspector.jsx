import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Check,
  FileCode2,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';

const HEADER_PRESETS = [
  {
    id: 'hardened',
    label: 'Защищённый (A+)',
    raw: [
      'HTTP/2 200',
      'strict-transport-security: max-age=31536000; includeSubDomains; preload',
      "content-security-policy: default-src 'self'; script-src 'self'; object-src 'none'",
      'x-frame-options: DENY',
      'x-content-type-options: nosniff',
      'referrer-policy: strict-origin-when-cross-origin',
      'permissions-policy: camera=(), microphone=(), geolocation=()',
    ].join('\n'),
  },
  {
    id: 'partial',
    label: 'Частичный (C)',
    raw: [
      'HTTP/1.1 200 OK',
      'Server: nginx/1.24.0',
      'X-Frame-Options: SAMEORIGIN',
      'X-Content-Type-Options: nosniff',
      'Referrer-Policy: no-referrer-when-downgrade',
    ].join('\n'),
  },
  {
    id: 'vulnerable',
    label: 'Уязвимый (F)',
    raw: [
      'HTTP/1.1 200 OK',
      'Server: Apache/2.4.49 (Ubuntu)',
      'X-Powered-By: PHP/8.1.2',
      'Access-Control-Allow-Origin: *',
    ].join('\n'),
  },
];

const SECURITY_CHECKS = [
  {
    key: 'strict-transport-security',
    title: 'Strict-Transport-Security (HSTS)',
    weight: 20,
    attack: 'MITM и откат до незашифрованного HTTP',
    recommendation: 'strict-transport-security: max-age=31536000; includeSubDomains',
    validate: (val) => /max-age=\d+/i.test(val),
  },
  {
    key: 'content-security-policy',
    title: 'Content-Security-Policy (CSP)',
    weight: 25,
    attack: 'XSS (межсайтовый скриптинг) и загрузка вредоносных скриптов',
    recommendation: "content-security-policy: default-src 'self'; object-src 'none'",
    validate: (val) => val.trim().length > 0 && !/unsafe-inline/i.test(val),
  },
  {
    key: 'x-frame-options',
    title: 'X-Frame-Options',
    weight: 15,
    attack: 'Clickjacking (подмена интерфейса через невидимый iframe)',
    recommendation: 'x-frame-options: DENY',
    validate: (val) => /^(deny|sameorigin)$/i.test(val.trim()),
  },
  {
    key: 'x-content-type-options',
    title: 'X-Content-Type-Options',
    weight: 15,
    attack: 'MIME-sniffing (интерпретация текста/картинки как исполняемого JS)',
    recommendation: 'x-content-type-options: nosniff',
    validate: (val) => val.trim().toLowerCase() === 'nosniff',
  },
  {
    key: 'referrer-policy',
    title: 'Referrer-Policy',
    weight: 15,
    attack: 'Утечка токенов/URL в заголовке Referer при переходе на внешние сайты',
    recommendation: 'referrer-policy: strict-origin-when-cross-origin',
    validate: (val) => val.trim().length > 0,
  },
  {
    key: 'permissions-policy',
    title: 'Permissions-Policy',
    weight: 10,
    attack: 'Несанкционированный доступ к камере, микрофону и геолокации',
    recommendation: 'permissions-policy: camera=(), microphone=(), geolocation=()',
    validate: (val) => val.trim().length > 0,
  },
];

function parseHeaders(rawText) {
  const map = new Map();
  rawText.split(/\r?\n/).forEach((line) => {
    const idx = line.indexOf(':');
    if (idx <= 0) return;
    const name = line.slice(0, idx).trim().toLowerCase();
    const value = line.slice(idx + 1).trim();
    if (name) map.set(name, value);
  });
  return map;
}

export default function HeadersInspector() {
  const [rawInput, setRawInput] = useState(HEADER_PRESETS[0].raw);
  const [copiedKey, setCopiedKey] = useState('');

  const analysis = useMemo(() => {
    const parsed = parseHeaders(rawInput);
    let score = 0;

    const results = SECURITY_CHECKS.map((rule) => {
      const value = parsed.get(rule.key);
      const present = typeof value === 'string' && value.length > 0;
      const valid = present && rule.validate(value);
      if (valid) score += rule.weight;
      else if (present) score += Math.floor(rule.weight / 2);

      return {
        ...rule,
        present,
        valid,
        value: value || '',
      };
    });

    const leaks = [];
    if (parsed.has('server')) {
      leaks.push(`Server: ${parsed.get('server')} — раскрывает тип/версию веб-сервера`);
    }
    if (parsed.has('x-powered-by')) {
      leaks.push(`X-Powered-By: ${parsed.get('x-powered-by')} — раскрывает стек бэкенда`);
    }
    if (parsed.get('access-control-allow-origin') === '*') {
      leaks.push('Access-Control-Allow-Origin: * — разрешает CORS-запросы с любого домена');
    }

    let grade = 'F';
    if (score >= 90 && leaks.length === 0) grade = 'A+';
    else if (score >= 75) grade = 'B';
    else if (score >= 45) grade = 'C';

    return { results, leaks, score, grade, totalParsed: parsed.size };
  }, [rawInput]);

  const copySnippet = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1500);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="cyber-card space-y-6 rounded-xl p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="cyber-soft inline-flex items-center gap-2 rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
            <FileCode2 className="h-3.5 w-3.5" />
            <span>HTTP SECURITY HEADERS AUDIT // OWASP</span>
          </div>
          <h2 className="mt-2 font-display text-xl font-bold text-[var(--text-primary)]">
            Анализатор HTTP-заголовков безопасности
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Вставьте заголовки ответа сервера (например, из <code className="font-mono">curl -I</code> или
            DevTools) и проверьте защиту от XSS, Clickjacking и MITM.
          </p>
        </div>

        <div className="cyber-soft flex items-center gap-3 rounded-lg px-4 py-2.5">
          <div>
            <div className="font-mono text-[10px] uppercase text-[var(--text-muted)]">Оценка</div>
            <div className="font-mono text-2xl font-extrabold text-[var(--text-primary)]">
              {analysis.grade}
            </div>
          </div>
          <div className="h-8 w-px bg-[var(--border-color)]" />
          <div>
            <div className="font-mono text-[10px] uppercase text-[var(--text-muted)]">Защита</div>
            <div className="font-mono text-lg font-bold text-[var(--text-primary)]">
              {analysis.score}%
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs text-[var(--text-muted)]">Пресеты:</span>
        {HEADER_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => setRawInput(preset.raw)}
            className="btn-secondary rounded-md px-2.5 py-1 font-mono text-xs cursor-pointer"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="headers-input"
            className="block font-mono text-xs font-semibold text-[var(--text-secondary)]"
          >
            Сырые HTTP-заголовки ответа ({analysis.totalParsed} распознано)
          </label>
          <textarea
            id="headers-input"
            rows={11}
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder="Strict-Transport-Security: max-age=31536000&#10;X-Frame-Options: DENY"
            className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3 font-mono text-xs text-[var(--text-primary)] outline-none focus:border-[var(--text-primary)]"
          />

          {analysis.leaks.length > 0 && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 space-y-1.5">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-amber-600 dark:text-amber-400">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Лишнее раскрытие информации (Information Disclosure)</span>
              </div>
              <ul className="space-y-1 pl-6 text-xs text-[var(--text-secondary)] list-disc">
                {analysis.leaks.map((leak) => (
                  <li key={leak} className="font-mono">
                    {leak}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="space-y-2.5">
          <div className="font-mono text-xs font-semibold text-[var(--text-secondary)]">
            Чек-лист обязательных заголовков OWASP
          </div>
          {analysis.results.map((item) => (
            <div
              key={item.key}
              className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {item.valid ? (
                    <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
                  ) : item.present ? (
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 shrink-0 text-rose-500" />
                  )}
                  <span className="font-mono text-xs font-bold text-[var(--text-primary)]">
                    {item.title}
                  </span>
                </div>
                <span className="font-mono text-[10px] font-semibold uppercase text-[var(--text-muted)]">
                  {item.valid ? 'OK' : item.present ? 'Слабо' : 'Отсутствует'}
                </span>
              </div>

              <p className="mt-1 pl-6 text-xs text-[var(--text-secondary)]">
                Защищает от: {item.attack}
              </p>

              {!item.valid && (
                <div className="mt-2 ml-6 flex items-center justify-between gap-2 rounded border border-[var(--border-color)] bg-[var(--bg-primary)] px-2.5 py-1.5">
                  <code className="truncate font-mono text-[11px] text-[var(--text-primary)]">
                    {item.recommendation}
                  </code>
                  <button
                    type="button"
                    onClick={() => copySnippet(item.key, item.recommendation)}
                    className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    title="Скопировать рекомендацию"
                  >
                    {copiedKey === item.key ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-500" />
                        <span>Скопировано</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Копия</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {item.valid && (
                <div className="mt-1.5 pl-6 flex items-center gap-1.5 font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{item.value}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
