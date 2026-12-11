import { useEffect, useState } from 'react';
import { CheckCircle2, KeyRound, ShieldAlert, ShieldCheck, Wifi } from 'lucide-react';
import { getHygieneTips } from '../services/contentService';

const ICONS = [ShieldCheck, KeyRound, ShieldAlert, Wifi];

export default function HygieneCards({ studiedIds = [], onToggleStudied }) {
  const [tips, setTips] = useState([]);

  useEffect(() => {
    getHygieneTips().then(setTips);
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
          Памятка «Базовая кибергигиена»
        </h3>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Четыре базовых правила защиты личных аккаунтов и устройств в сети.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tips.map((tip, idx) => {
          const Icon = ICONS[idx % ICONS.length];
          const studied = studiedIds.includes(tip.id);

          return (
            <div key={tip.id} className="cyber-card flex flex-col justify-between rounded-xl p-4">
              <div>
                <div
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent)',
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-md"
                >
                  <Icon className="h-4 w-4" />
                </div>
                <h4 className="mt-3 font-display text-sm font-bold text-[var(--text-primary)]">
                  {tip.title}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {tip.desc}
                </p>
              </div>

              {onToggleStudied && (
                <button
                  type="button"
                  onClick={() => onToggleStudied(tip.id)}
                  style={
                    studied
                      ? {
                          borderColor: 'var(--status-ok)',
                          backgroundColor: 'var(--status-ok-soft)',
                          color: 'var(--status-ok)',
                        }
                      : undefined
                  }
                  className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-soft)] px-2.5 py-1.5 font-mono text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] cursor-pointer"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{studied ? 'Изучено' : 'Отметить изученным'}</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
