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
    const queryParams = [];
    parsed.searchParams.forEach((val, key) => {
      if (/^(utm_|fbclid|gclid|yclid|ref)/i.test(key)) {
        trackingParams.push(`${key}=${val}`);
      } else {
        queryParams.push(`${key}=${val}`);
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
      pathname: parsed.pathname || '/',
      trackingParams,
      queryParams,
      warnings,
      verdict,
      verdictTone,
    };
  } catch {
    return { error: 'Некорректный формат URL. Пример: https://college.edu.kg/news?utm_source=tg' };
  }
}

export default function UrlInspector() {
  const [urlInput, setUrlInput] = useState(
    'http://xn--e1afmkfd.college-portal.xyz:8080/login?utm_source=sms&token=123'
  );

  const report = useMemo(() => inspectUrl(urlInput), [urlInput]);

  return (
    <div className="cyber-card rounded-xl p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-[#06B6D4]">
            <Globe className="h-4 w-4" />
            <span>URL &amp; Link Security Inspector</span>
          </div>
          <h3 className="mt-0.5 font-display text-lg font-bold text-[#F3F4F6]">
            Анализатор ссылок и трекинг-меток
          </h3>
        </div>
      </div>

      <div>
        <label htmlFor="url-inspector-input" className="block text-xs text-[#9CA3AF]">
          Вставьте ссылку для локального разбора
        </label>
        <input
          id="url-inspector-input"
          type="text"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="https://example.com/path?utm_source=..."
          className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#0B0F17] px-3.5 py-2.5 font-mono text-xs text-[#F3F4F6] focus:border-[#06B6D4] focus:outline-none"
        />
      </div>

      {report.error ? (
        <div className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 font-mono text-xs text-[#EF4444]">
          {report.error}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Вердикт */}
          <div
            className={`flex items-center gap-2.5 rounded-lg border p-3 text-xs font-semibold ${
              report.verdictTone === 'danger'
                ? 'border-[#EF4444]/50 bg-[#EF4444]/10 text-[#EF4444]'
                : report.verdictTone === 'warn'
                  ? 'border-[#F59E0B]/50 bg-[#F59E0B]/10 text-[#F59E0B]'
                  : 'border-[#10B981]/50 bg-[#10B981]/10 text-[#10B981]'
            }`}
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

          {/* Разобранные компоненты */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 font-mono text-xs">
            <div className="rounded-lg border border-white/10 bg-[#0B0F17] p-3">
              <div className="text-[10px] text-[#9CA3AF]">ПРОТОКОЛ</div>
              <div className={report.isHttps ? 'mt-1 text-[#10B981]' : 'mt-1 text-[#EF4444]'}>
                {report.protocol}
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#0B0F17] p-3">
              <div className="text-[10px] text-[#9CA3AF]">ДОМЕН (HOST)</div>
              <div className="mt-1 truncate text-[#F3F4F6]">{report.host}</div>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#0B0F17] p-3">
              <div className="text-[10px] text-[#9CA3AF]">СУБДОМЕНЫ</div>
              <div className="mt-1 truncate text-[#06B6D4]">{report.subdomains}</div>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#0B0F17] p-3">
              <div className="text-[10px] text-[#9CA3AF]">ПОРТ</div>
              <div className="mt-1 text-[#F3F4F6]">{report.port}</div>
            </div>
          </div>

          {report.warnings.length > 0 && (
            <ul className="space-y-1.5 text-xs text-[#F59E0B]">
              {report.warnings.map((w, i) => (
                <li key={i} className="rounded border border-[#F59E0B]/30 bg-[#F59E0B]/5 px-3 py-2">
                  • {w}
                </li>
              ))}
            </ul>
          )}

          <div className="rounded-lg border border-white/10 bg-[#0B0F17] p-3 font-mono text-xs">
            <div className="text-[10px] text-[#9CA3AF]">UTM / ТРЕКИНГ-МЕТКИ</div>
            <div className="mt-1 text-[#F3F4F6]">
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
