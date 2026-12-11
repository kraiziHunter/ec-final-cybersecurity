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
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-3">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-secondary)]">
            <ShieldAlert className="h-4 w-4 text-[var(--text-primary)]" />
            <span>Живой радар уязвимостей (CVE)</span>
          </div>
          <h3 className="mt-0.5 font-display text-lg font-bold text-[var(--text-primary)]">
            Актуальные уязвимости ПО
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="cyber-soft rounded px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-primary)]">
            {loading ? 'ЗАГРУЗКА...' : source === 'live' ? 'LIVE: cve.circl.lu' : 'LOCAL CACHE'}
          </span>

          <button
            type="button"
            onClick={loadFeed}
            disabled={loading}
            aria-label="Обновить CVE"
            className="btn-secondary rounded-md p-1.5 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {items.map((cve) => {
          const score = Number.isFinite(cve.cvss) ? cve.cvss : 7.5;
          const levelLabel = score >= 9 ? 'CRIT' : score >= 7 ? 'HIGH' : 'MED';

          return (
            <div key={cve.id} className="cyber-soft rounded-lg p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2 font-mono text-xs">
                <span className="font-semibold text-[var(--text-primary)]">{cve.id}</span>
                <span
                  style={
                    score >= 9
                      ? { backgroundColor: 'var(--accent-bg)', color: 'var(--accent-text)' }
                      : undefined
                  }
                  className="rounded border border-[var(--border-color)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-primary)]"
                >
                  {levelLabel} · {score.toFixed(1)}
                </span>
              </div>
              <p className="line-clamp-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                {cve.summary}
              </p>
              <div className="font-mono text-[10px] text-[var(--text-muted)]">
                Дата: {cve.published}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
