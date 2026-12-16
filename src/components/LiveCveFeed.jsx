import { useEffect, useMemo, useState } from 'react';
import { Bookmark, ExternalLink, RefreshCw, Search, ShieldAlert } from 'lucide-react';
import { fetchLiveCveFeed } from '../services/contentService';

const SEVERITY_FILTERS = [
  { id: 'ALL', label: 'Все' },
  { id: 'CRIT', label: 'CRIT' },
  { id: 'HIGH', label: 'HIGH' },
  { id: 'MED', label: 'MED' },
];

export default function LiveCveFeed({ limit = 6, bookmarks = [], onToggleBookmark }) {
  const [items, setItems] = useState([]);
  const [source, setSource] = useState('loading');
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');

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

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((cve) => {
      const score = Number.isFinite(cve.cvss) ? cve.cvss : 7.5;
      const level = score >= 9 ? 'CRIT' : score >= 7 ? 'HIGH' : 'MED';
      if (severityFilter !== 'ALL' && level !== severityFilter) return false;
      if (!q) return true;
      return (
        cve.id.toLowerCase().includes(q) ||
        (cve.summary || '').toLowerCase().includes(q)
      );
    });
  }, [items, query, severityFilter]);

  const bookmarkedIds = useMemo(
    () => new Set(bookmarks.map((b) => b.id)),
    [bookmarks]
  );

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

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative min-w-0 sm:min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по CVE-ID или ключевому слову..."
            className="cyber-input w-full rounded-lg py-2 pr-3 pl-8 font-mono text-xs"
          />
        </div>

        <div className="flex flex-wrap gap-1 font-mono text-[11px]">
          {SEVERITY_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSeverityFilter(f.id)}
              className={`rounded-md px-2.5 py-1.5 font-semibold cursor-pointer ${
                severityFilter === f.id ? 'btn-primary' : 'btn-secondary'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="cyber-soft rounded-lg p-4 text-center font-mono text-xs text-[var(--text-secondary)]">
          По вашему запросу CVE не найдены.
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filteredItems.map((cve) => {
            const score = Number.isFinite(cve.cvss) ? cve.cvss : 7.5;
            const levelLabel = score >= 9 ? 'CRIT' : score >= 7 ? 'HIGH' : 'MED';
            const isBookmarked = bookmarkedIds.has(cve.id);
            const nvdUrl = `https://nvd.nist.gov/vuln/detail/${encodeURIComponent(cve.id)}`;

            return (
              <div key={cve.id} className="cyber-soft rounded-lg p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2 font-mono text-xs">
                  <a
                    href={nvdUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)] hover:underline"
                  >
                    <span>{cve.id}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>

                  <div className="flex items-center gap-1.5">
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

                    {onToggleBookmark && (
                      <button
                        type="button"
                        onClick={() =>
                          onToggleBookmark({
                            id: cve.id,
                            type: 'CVE',
                            title: `${cve.id} (${levelLabel} ${score.toFixed(1)})`,
                            url: '/cyber-lab?tool=cve',
                          })
                        }
                        aria-label={isBookmarked ? `Убрать ${cve.id} из закладок` : `Добавить ${cve.id} в закладки`}
                        title={isBookmarked ? 'В закладках' : 'Добавить в закладки'}
                        className={`rounded p-1 cursor-pointer ${
                          isBookmarked ? 'btn-primary' : 'btn-secondary'
                        }`}
                      >
                        <Bookmark className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="line-clamp-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {cve.summary}
                </p>

                <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-muted)]">
                  <span>Дата: {cve.published}</span>
                  <a
                    href={nvdUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--text-primary)] hover:underline"
                  >
                    NVD карточка →
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
