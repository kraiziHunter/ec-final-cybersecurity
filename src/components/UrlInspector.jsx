import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Globe,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'clck.ru', 'cutt.ly'];
const TRACKING_PARAM_RE = /^(utm_|fbclid|gclid|yclid|mc_cid|mc_eid|ref$)/i;
const REDIRECT_PARAM_RE = /^(redirect|redirect_uri|next|url|return|return_to|goto|dest|continue)$/i;

const URL_PRESETS = [
  {
    id: 'safe',
    label: 'Безопасная',
    url: 'https://cyberlab.kg/courses/network-security?utm_source=telegram&fbclid=IwAR9xDemo',
  },
  {
    id: 'idn',
    label: 'IDN-спуфинг',
    url: 'https://xn--80ak6aa92e.com/auth/login?next=https://evil-portal.xyz/steal&utm_medium=sms',
  },
  {
    id: 'ip',
    label: 'Фишинг по IP',
    url: 'http://192.168.1.45:8080/bank-login@secure-update.xyz?redirect=http://10.0.0.8/drop',
  },
];

// RFC 3492 Punycode decoder for xn-- labels
function decodePunycodeLabel(input) {
  if (!input.startsWith('xn--')) return input;
  const encoded = input.slice(4);
  const base = 36;
  const tMin = 1;
  const tMax = 26;
  const skew = 38;
  const damp = 700;
  const initialBias = 72;
  const initialN = 128;

  const adapt = (delta, numPoints, firstTime) => {
    let d = firstTime ? Math.floor(delta / damp) : delta >> 1;
    d += Math.floor(d / numPoints);
    let k = 0;
    while (d > ((base - tMin) * tMax) >> 1) {
      d = Math.floor(d / (base - tMin));
      k += base;
    }
    return k + Math.floor(((base - tMin + 1) * d) / (d + skew));
  };

  const decodeDigit = (cp) => {
    if (cp >= 48 && cp <= 57) return cp - 22;
    if (cp >= 65 && cp <= 90) return cp - 65;
    if (cp >= 97 && cp <= 122) return cp - 97;
    return base;
  };

  try {
    const basicEnd = encoded.lastIndexOf('-');
    const output = [];
    if (basicEnd > 0) {
      for (let j = 0; j < basicEnd; j += 1) {
        output.push(encoded.charCodeAt(j));
      }
    }

    let n = initialN;
    let i = 0;
    let bias = initialBias;
    let idx = basicEnd > 0 ? basicEnd + 1 : 0;

    while (idx < encoded.length) {
      const oldi = i;
      let w = 1;
      for (let k = base; ; k += base) {
        if (idx >= encoded.length) return input;
        const digit = decodeDigit(encoded.charCodeAt(idx));
        idx += 1;
        if (digit >= base) return input;
        i += digit * w;
        const t = k <= bias ? tMin : k >= bias + tMax ? tMax : k - bias;
        if (digit < t) break;
        w *= base - t;
      }
      const outLen = output.length + 1;
      bias = adapt(i - oldi, outLen, oldi === 0);
      n += Math.floor(i / outLen);
      i %= outLen;
      output.splice(i, 0, n);
      i += 1;
    }

    return String.fromCodePoint(...output);
  } catch {
    return input;
  }
}

function decodeHostUnicode(host) {
  return host
    .split('.')
    .map((label) => decodePunycodeLabel(label))
    .join('.');
}

function analyzeScripts(unicodeHost) {
  const hasLatin = /[a-zA-Z]/.test(unicodeHost);
  const hasCyrillic = /[\u0400-\u04FF]/.test(unicodeHost);
  const labels = unicodeHost.split('.');
  const mixedLabel = labels.some(
    (label) => /[a-zA-Z]/.test(label) && /[\u0400-\u04FF]/.test(label)
  );
  return {
    hasLatin,
    hasCyrillic,
    hasMixedScripts: (hasLatin && hasCyrillic) || mixedLabel,
    mixedLabel,
  };
}

function inspectUrl(rawUrl) {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { error: 'Введите URL для анализа.' };

  try {
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
    const parsed = new URL(normalized);
    const host = parsed.hostname.toLowerCase();
    const unicodeHost = decodeHostUnicode(host);
    const scripts = analyzeScripts(unicodeHost);
    const parts = host.split('.');
    const subdomains = parts.length > 2 ? parts.slice(0, -2).join('.') : '—';
    const isHttps = parsed.protocol === 'https:';
    const hasPunycode = host.includes('xn--');
    const isShortener = SHORTENERS.includes(host);
    const hasAtSymbol = parsed.href.includes('@');
    const isIpHost = /^\d{1,3}(\.\d{1,3}){3}$/.test(host);

    const trackingParams = [];
    const redirectParams = [];
    const cleanUrlObj = new URL(parsed.href);

    parsed.searchParams.forEach((val, key) => {
      if (TRACKING_PARAM_RE.test(key)) {
        trackingParams.push(`${key}=${val}`);
        cleanUrlObj.searchParams.delete(key);
      }
      if (REDIRECT_PARAM_RE.test(key)) {
        redirectParams.push(`${key}=${val}`);
      }
    });

    const warnings = [];
    if (!isHttps) {
      warnings.push('Используется незашифрованный протокол HTTP (риск перехвата трафика).');
    }
    if (hasPunycode) {
      warnings.push(
        `Обнаружен Punycode (xn--) → Unicode: «${unicodeHost}» (возможна IDN-атака подменой символов).`
      );
    }
    if (scripts.hasMixedScripts) {
      warnings.push(
        'В домене смешаны разные алфавиты (кириллица и латиница) — высокий риск фишингового спуфинга.'
      );
    }
    if (redirectParams.length > 0) {
      warnings.push(
        `Обнаружены параметры перенаправления (${redirectParams.join(', ')}) — риск Open Redirect.`
      );
    }
    if (isShortener) {
      warnings.push('Ссылка использует сервис сокращения — реальный адрес назначения скрыт.');
    }
    if (hasAtSymbol) {
      warnings.push('Символ "@" в URL может маскировать реальный домен перехода.');
    }
    if (isIpHost) {
      warnings.push('Вместо доменного имени используется прямой IPv4-адрес.');
    }

    let verdict = '[ НИЗКИЙ РИСК ]';
    let verdictTone = 'safe';
    if (hasPunycode || scripts.hasMixedScripts || hasAtSymbol || isIpHost) {
      verdict = '[ ВЫСОКИЙ РИСК ] Подозрительный URL';
      verdictTone = 'danger';
    } else if (!isHttps || isShortener || redirectParams.length > 0 || warnings.length > 0) {
      verdict = '[ ТРЕБУЕТ ПРОВЕРКИ ]';
      verdictTone = 'warn';
    }

    return {
      protocol: parsed.protocol.replace(':', '').toUpperCase(),
      isHttps,
      host,
      unicodeHost,
      hasPunycode,
      scripts,
      subdomains,
      port: parsed.port || (isHttps ? '443 (по умолч.)' : '80 (по умолч.)'),
      trackingParams,
      redirectParams,
      cleanUrl: cleanUrlObj.toString(),
      warnings,
      verdict,
      verdictTone,
    };
  } catch {
    return { error: 'Некорректный формат URL. Пример: https://cyberlab.org/news?utm_source=tg' };
  }
}

export default function UrlInspector() {
  const [urlInput, setUrlInput] = useState(URL_PRESETS[1].url);
  const [cleanedCopied, setCleanedCopied] = useState(false);

  const report = useMemo(() => inspectUrl(urlInput), [urlInput]);

  const handleCleanAndCopy = async () => {
    if (report.error || !report.cleanUrl) return;
    setUrlInput(report.cleanUrl);
    await navigator.clipboard?.writeText(report.cleanUrl);
    setCleanedCopied(true);
    setTimeout(() => setCleanedCopied(false), 1800);
  };

  return (
    <div className="cyber-card rounded-xl p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-secondary)]">
            <Globe className="h-4 w-4 text-[var(--text-primary)]" />
            <span>URL &amp; Link Security Inspector</span>
          </div>
          <h3 className="mt-0.5 font-display text-lg font-bold text-[var(--text-primary)]">
            Анализатор ссылок, Punycode и трекинг-меток
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[10px] uppercase text-[var(--text-muted)]">
            Пресеты:
          </span>
          {URL_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setUrlInput(preset.url);
                setCleanedCopied(false);
              }}
              className="btn-secondary rounded-md px-2.5 py-1 font-mono text-[11px] font-medium cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="url-inspector-input" className="block text-xs text-[var(--text-secondary)]">
          Вставьте ссылку для локального разбора
        </label>
        <div className="mt-1.5 flex flex-wrap gap-2">
          <input
            id="url-inspector-input"
            type="text"
            value={urlInput}
            onChange={(e) => {
              setUrlInput(e.target.value);
              setCleanedCopied(false);
            }}
            placeholder="https://example.com/path?utm_source=..."
            className="cyber-input min-w-0 sm:min-w-[240px] flex-1 rounded-lg px-3.5 py-2.5 font-mono text-xs"
          />

          <button
            type="button"
            disabled={Boolean(report.error)}
            onClick={handleCleanAndCopy}
            className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-mono text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            {cleanedCopied ? <Check className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
            <span>{cleanedCopied ? 'Очищено и скопировано' : 'Очистить ссылку'}</span>
          </button>
        </div>
      </div>

      {report.error ? (
        <div className="cyber-soft rounded-lg p-3 font-mono text-xs text-[var(--text-primary)]">
          {report.error}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="cyber-soft flex items-center gap-2.5 rounded-lg p-3 font-mono text-xs font-semibold text-[var(--text-primary)]">
            {report.verdictTone === 'safe' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : report.verdictTone === 'warn' ? (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            ) : (
              <ShieldAlert className="h-4 w-4 shrink-0" />
            )}
            <span>Вердикт: {report.verdict}</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 font-mono text-xs">
            <div className="cyber-soft rounded-lg p-3">
              <div className="text-[10px] text-[var(--text-muted)]">ПРОТОКОЛ</div>
              <div className="mt-1 font-semibold text-[var(--text-primary)]">
                {report.protocol} {report.isHttps ? '(TLS)' : '(OPEN)'}
              </div>
            </div>
            <div className="cyber-soft rounded-lg p-3">
              <div className="text-[10px] text-[var(--text-muted)]">ДОМЕН (HOST)</div>
              <div className="mt-1 truncate text-[var(--text-primary)]">{report.host}</div>
            </div>
            <div className="cyber-soft rounded-lg p-3">
              <div className="text-[10px] text-[var(--text-muted)]">СУБДОМЕНЫ</div>
              <div className="mt-1 truncate text-[var(--text-secondary)]">{report.subdomains}</div>
            </div>
            <div className="cyber-soft rounded-lg p-3">
              <div className="text-[10px] text-[var(--text-muted)]">ПОРТ</div>
              <div className="mt-1 text-[var(--text-primary)]">{report.port}</div>
            </div>
          </div>

          {(report.hasPunycode || report.scripts.hasMixedScripts) && (
            <div className="cyber-soft rounded-lg p-3.5 space-y-2 font-mono text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] uppercase text-[var(--text-muted)]">
                  IDN / PUNYCODE ДЕКОДИРОВАНИЕ И АНАЛИЗ АЛФАВИТОВ
                </span>
                <span className="rounded border border-[var(--border-color)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-primary)]">
                  {report.scripts.hasMixedScripts
                    ? 'СМЕШАННЫЕ АЛФАВИТЫ (CYR + LAT)'
                    : report.scripts.hasCyrillic
                      ? 'КИРИЛЛИЦА'
                      : 'ЛАТИНИЦА'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1 text-sm">
                <span className="text-xs text-[var(--text-secondary)]">Unicode-домен:</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {Array.from(report.unicodeHost).map((ch, idx) => {
                    const isCyr = /[\u0400-\u04FF]/.test(ch);
                    return (
                      <span
                        key={idx}
                        title={isCyr ? 'Кириллица' : 'Латиница / символ'}
                        className={
                          isCyr
                            ? 'rounded border border-[var(--text-primary)] px-0.5 font-bold underline'
                            : ''
                        }
                      >
                        {ch}
                      </span>
                    );
                  })}
                </span>
              </div>
            </div>
          )}

          {report.warnings.length > 0 && (
            <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
              {report.warnings.map((w, i) => (
                <li key={i} className="cyber-soft rounded px-3 py-2">
                  • {w}
                </li>
              ))}
            </ul>
          )}

          <div className="grid gap-3 md:grid-cols-2 font-mono text-xs">
            <div className="cyber-soft rounded-lg p-3">
              <div className="text-[10px] text-[var(--text-muted)]">UTM / ТРЕКИНГ-МЕТКИ</div>
              <div className="mt-1 break-all text-[var(--text-primary)]">
                {report.trackingParams.length > 0
                  ? report.trackingParams.join(', ')
                  : 'Трекинг-параметры не обнаружены'}
              </div>
            </div>

            <div className="cyber-soft rounded-lg p-3">
              <div className="text-[10px] text-[var(--text-muted)]">
                ПАРАМЕТРЫ РЕДИРЕКТА (?next, ?redirect)
              </div>
              <div className="mt-1 break-all text-[var(--text-primary)]">
                {report.redirectParams.length > 0
                  ? report.redirectParams.join(', ')
                  : 'Подозрительные редиректы не обнаружены'}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
