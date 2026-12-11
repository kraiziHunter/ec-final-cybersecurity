import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Globe, ShieldAlert } from 'lucide-react';

const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'clck.ru', 'cutt.ly'];

function inspectUrl(rawUrl) {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { error: 'Введите URL для анализа.' };

  try {
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
    const parsed = new URL(normalized);
    const host = parsed.hostname.toLowerCase();
    const parts = host.split('.');
    const subdomains = parts.length > 2 ? parts.slice(0, -2).join('.') : '—';
    const isHttps = parsed.protocol === 'https:';
    const hasPunycode = host.includes('xn--');
    const isShortener = SHORTENERS.includes(host);
    const hasAtSymbol = parsed.href.includes('@');
    const isIpHost = /^\d{1,3}(\.\d{1,3}){3}$/.test(host);

    const trackingParams = [];
    parsed.searchParams.forEach((val, key) => {
      if (/^(utm_|fbclid|gclid|yclid|ref)/i.test(key)) {
        trackingParams.push(`${key}=${val}`);
      }
    });

    const warnings = [];
    if (!isHttps) warnings.push('Используется незашифрованный протокол HTTP (риск перехвата трафика).');
    if (hasPunycode) warnings.push('Обнаружен Punycode (xn--) — возможна подмена похожими символами (IDN homograph).');
    if (isShortener) warnings.push('Ссылка использует сервис сокращения — реальный адрес назначения скрыт.');
    if (hasAtSymbol) warnings.push('Символ "@" в URL может маскировать реальный домен перехода.');
    if (isIpHost) warnings.push('Вместо доменного имени используется прямой IPv4-адрес.');

    let verdict = 'Низкий риск';
    let verdictTone = 'safe';
    if (hasPunycode || hasAtSymbol || isIpHost) {
      verdict = 'Высокий риск (подозрительный URL)';
      verdictTone = 'danger';
    } else if (!isHttps || isShortener || warnings.length > 0) {
      verdict = 'Требует проверки';
      verdictTone = 'warn';
    }

    return {
      protocol: parsed.protocol.replace(':', '').toUpperCase(),
      isHttps,
      host,
      subdomains,
      port: parsed.port || (isHttps ? '443 (по умолч.)' : '80 (по умолч.)'),
      trackingParams,
      warnings,
      verdict,
      verdictTone,
    };
  } catch {
    return { error: 'Некорректный формат URL. Пример: https://cyberlab.org/news?utm_source=tg' };
  }
}

export default function UrlInspector() {
  const [urlInput, setUrlInput] = useState(
    'http://xn--e1afmkfd.cyberl0b-portal.xyz:8080/login?utm_source=sms&token=123'
  );

  const report = useMemo(() => inspectUrl(urlInput), [urlInput]);

  return (
    <div className="cyber-card rounded-xl p-5 space-y-5">
      <div className="border-b border-[var(--border-subtle)] pb-4">
        <div className="flex items-center gap-2 font-mono text-xs text-[var(--accent)]">
          <Globe className="h-4 w-4" />
          <span>URL &amp; Link Security Inspector</span>
        </div>
        <h3 className="mt-0.5 font-display text-lg font-bold text-[var(--text-primary)]">
          Анализатор ссылок и трекинг-меток
        </h3>
      </div>

      <div>
        <label htmlFor="url-inspector-input" className="block text-xs text-[var(--text-secondary)]">
          Вставьте ссылку для локального разбора
        </label>
        <input
          id="url-inspector-input"
          type="text"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="https://example.com/path?utm_source=..."
          className="cyber-input mt-1.5 w-full rounded-lg px-3.5 py-2.5 font-mono text-xs"
        />
      </div>

      {report.error ? (
        <div
          style={{
            borderColor: 'var(--status-danger)',
            backgroundColor: 'var(--status-danger-soft)',
            color: 'var(--status-danger)',
          }}
          className="rounded-lg border p-3 font-mono text-xs"
        >
          {report.error}
        </div>
      ) : (
        <div className="space-y-4">
          <div
            style={{
              borderColor:
                report.verdictTone === 'danger'
                  ? 'var(--status-danger)'
                  : report.verdictTone === 'warn'
                    ? 'var(--status-warn)'
                    : 'var(--status-ok)',
              backgroundColor:
                report.verdictTone === 'danger'
                  ? 'var(--status-danger-soft)'
                  : report.verdictTone === 'warn'
                    ? 'var(--status-warn-soft)'
                    : 'var(--status-ok-soft)',
              color:
                report.verdictTone === 'danger'
                  ? 'var(--status-danger)'
                  : report.verdictTone === 'warn'
                    ? 'var(--status-warn)'
                    : 'var(--status-ok)',
            }}
            className="flex items-center gap-2.5 rounded-lg border p-3 text-xs font-semibold"
          >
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
              <div className="text-[10px] text-[var(--text-secondary)]">ПРОТОКОЛ</div>
              <div
                style={{ color: report.isHttps ? 'var(--status-ok)' : 'var(--status-danger)' }}
                className="mt-1 font-semibold"
              >
                {report.protocol}
              </div>
            </div>
            <div className="cyber-soft rounded-lg p-3">
              <div className="text-[10px] text-[var(--text-secondary)]">ДОМЕН (HOST)</div>
              <div className="mt-1 truncate text-[var(--text-primary)]">{report.host}</div>
            </div>
            <div className="cyber-soft rounded-lg p-3">
              <div className="text-[10px] text-[var(--text-secondary)]">СУБДОМЕНЫ</div>
              <div className="mt-1 truncate text-[var(--accent)]">{report.subdomains}</div>
            </div>
            <div className="cyber-soft rounded-lg p-3">
              <div className="text-[10px] text-[var(--text-secondary)]">ПОРТ</div>
              <div className="mt-1 text-[var(--text-primary)]">{report.port}</div>
            </div>
          </div>

          {report.warnings.length > 0 && (
            <ul className="space-y-1.5 text-xs text-[var(--status-warn)]">
              {report.warnings.map((w, i) => (
                <li
                  key={i}
                  style={{
                    borderColor: 'var(--status-warn)',
                    backgroundColor: 'var(--status-warn-soft)',
                  }}
                  className="rounded border px-3 py-2"
                >
                  • {w}
                </li>
              ))}
            </ul>
          )}

          <div className="cyber-soft rounded-lg p-3 font-mono text-xs">
            <div className="text-[10px] text-[var(--text-secondary)]">UTM / ТРЕКИНГ-МЕТКИ</div>
            <div className="mt-1 text-[var(--text-primary)]">
              {report.trackingParams.length > 0
                ? report.trackingParams.join(', ')
                : 'Трекинг-параметры не обнаружены'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
