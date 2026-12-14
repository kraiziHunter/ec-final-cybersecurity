import { useState } from 'react';
import { Flame, X } from 'lucide-react';

const ONBOARDING_KEY = 'ec-onboarding-dismissed';

export default function OnboardingToast() {
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(ONBOARDING_KEY) === 'true';
    } catch {
      return false;
    }
  });

  if (dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(ONBOARDING_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="fixed right-4 bottom-4 z-40 max-w-xs sm:right-6 sm:bottom-6">
      <div className="cyber-card space-y-2.5 p-3.5 shadow-lg">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
            <Flame className="h-3.5 w-3.5 shrink-0 text-orange-500 fill-orange-500/25" />
            <span>ПОДСКАЗКА</span>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Скрыть подсказку"
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          Выполняйте Задание дня или проходите тесты в модулях, чтобы поддерживать ежедневный стрик.
        </p>

        <button
          type="button"
          onClick={handleDismiss}
          className="btn-secondary w-full rounded px-2.5 py-1.5 font-mono text-[11px] font-semibold cursor-pointer"
        >
          Понятно, скрыть
        </button>
      </div>
    </div>
  );
}
