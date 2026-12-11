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
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-[#EF4444]">
            <ShieldAlert className="h-4 w-4" />
            <span>Живой радар уязвимостей (CVE)</span>
          </div>
          <h3 className="mt-0.5 font-display text-lg font-bold text-[#F3F4F6]">
            Актуальные уязвимости ПО
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`rounded border px-2 py-0.5 font-mono text-[10px] ${
              source === 'live'
                ? 'border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]'
                : 'border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#F59E0B]'
            }`}
          >
            {loading ? 'ЗАГРУЗКА...' : source === 'live' ? 'LIVE: cve.circl.lu' : 'LOCAL FALLBACK'}
          </span>

          <button
            type="button"
            onClick={loadFeed}
            disabled={loading}
            aria-label="Обновить CVE"
            className="rounded-md border border-white/10 bg-[#0B0F17] p-1.5 text-[#9CA3AF] hover:border-[#06B6D4] hover:text-[#06B6D4] cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {items.map((cve) => {
          const score = Number.isFinite(cve.cvss) ? cve.cvss : 7.5;
          const badgeClass =
            score >= 9
              ? 'border-[#EF4444]/40 bg-[#EF4444]/10 text-[#EF4444]'
              : score >= 7
                ? 'border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#F59E0B]'
                : 'border-[#06B6D4]/40 bg-[#06B6D4]/10 text-[#06B6D4]';

          return (
            <div
              key={cve.id}
              className="rounded-lg border border-white/10 bg-[#0B0F17] p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2 font-mono text-xs">
                <span className="font-semibold text-[#06B6D4]">{cve.id}</span>
                <span className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${badgeClass}`}>
                  CVSS {score.toFixed(1)}
                </span>
              </div>
              <p className="line-clamp-3 text-xs leading-relaxed text-[#9CA3AF]">{cve.summary}</p>
              <div className="font-mono text-[10px] text-[#9CA3AF]/70">Дата: {cve.published}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
