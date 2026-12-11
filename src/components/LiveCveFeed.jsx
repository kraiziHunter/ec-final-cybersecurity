import { useEffect, useState } from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';
import { fetchLiveCveFeed } from '../services/contentService';

export default function LiveCveFeed({ limit = 6 }) {
  const [items, setItems] = useState([]);
  const [source, setSource] = useState('loading');
  const [loading, setLoading] = useState(true);

  const loadFeed = async () => {
    setLoading(true);
    const res = await fetchLiveCveFeed(limit);
    setItems(res.items);
    setSource(res.source);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    fetchLiveCveFeed(limit).then((res) => {
      if (active) {
        setItems(res.items);
        setSource(res.source);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [limit]);

  return (
    <div className="cyber-card rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--status-danger)]">
            <ShieldAlert className="h-4 w-4" />
            <span>Живой радар уязвимостей (CVE)</span>
          </div>
          <h3 className="mt-0.5 font-display text-lg font-bold text-[var(--text-primary)]">
            Актуальные уязвимости ПО
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span
            style={{
              backgroundColor: source === 'live' ? 'var(--status-ok-soft)' : 'var(--status-warn-soft)',
              color: source === 'live' ? 'var(--status-ok)' : 'var(--status-warn)',
              borderColor: source === 'live' ? 'var(--status-ok)' : 'var(--status-warn)',
            }}
            className="rounded border px-2 py-0.5 font-mono text-[10px] font-semibold"
          >
            {loading ? 'ЗАГРУЗКА...' : source === 'live' ? 'LIVE: cve.circl.lu' : 'LOCAL FALLBACK'}
          </span>

          <button
            type="button"
            onClick={loadFeed}
            disabled={loading}
            aria-label="Обновить CVE"
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-soft)] p-1.5 text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {items.map((cve) => {
          const score = Number.isFinite(cve.cvss) ? cve.cvss : 7.5;
          const color =
            score >= 9
              ? 'var(--status-danger)'
              : score >= 7
                ? 'var(--status-warn)'
                : 'var(--accent)';
          const bg =
            score >= 9
              ? 'var(--status-danger-soft)'
              : score >= 7
                ? 'var(--status-warn-soft)'
                : 'var(--accent-soft)';

          return (
            <div key={cve.id} className="cyber-soft rounded-lg p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2 font-mono text-xs">
                <span className="font-semibold text-[var(--accent)]">{cve.id}</span>
                <span
                  style={{ color, backgroundColor: bg, borderColor: color }}
                  className="rounded border px-1.5 py-0.5 text-[10px] font-semibold"
                >
                  CVSS {score.toFixed(1)}
                </span>
              </div>
              <p className="line-clamp-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                {cve.summary}
              </p>
              <div className="font-mono text-[10px] text-[var(--text-secondary)]">
                Дата: {cve.published}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
