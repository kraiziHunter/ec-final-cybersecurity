import { useEffect, useState } from 'react';
import { CheckCircle2, Flame, Sparkles, Terminal, XCircle } from 'lucide-react';
import { getDailyChallengeForDate } from '../data/dailyChallenges';
import { getCustomDailyChallenges, subscribeToAdminTasks } from '../services/adminTasksService';
import { getLogicalDate, recordXpActivity } from '../services/progressService';

export default function DailyChallenge({ progress, compact = false }) {
  const today = progress?.today || getLogicalDate(progress?.simulatedDayOffset || 0);
  const [customList, setCustomList] = useState(() => getCustomDailyChallenges());

  useEffect(() => {
    const unsub = subscribeToAdminTasks((snap) => {
      setCustomList(snap.customDaily || []);
    });
    return () => unsub();
  }, []);

  const challenge = customList[0] || getDailyChallengeForDate(today);
  const alreadyDone = (progress?.dailyCompletedDates || []).includes(today);

  const [selected, setSelected] = useState(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setSelected(null);
    setChecked(false);
  }, [today, challenge.id]);

  const handleAnswer = (idx) => {
    if (alreadyDone) return;
    setSelected(idx);
    setChecked(true);
    if (idx === challenge.correctIndex) {
      recordXpActivity(challenge.xp || 25, { dailyChallengeDate: today });
    }
  };

  const isCorrect = checked && selected === challenge.correctIndex;

  const card = (
    <div className={`cyber-card ${compact ? 'p-4 space-y-3' : 'p-5 space-y-4'}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-3">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-secondary)]">
              <Sparkles className="h-4 w-4 text-[var(--text-primary)]" />
              <span>ЗАДАНИЕ ДНЯ // {challenge.category}</span>
            </div>
            <h2 className="mt-0.5 font-display text-lg font-bold text-[var(--text-primary)]">
              {challenge.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            <span
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-semibold ${
                alreadyDone
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
                  : 'border-red-500/40 bg-red-500/10 text-red-500'
              }`}
            >
              <Flame className="h-3.5 w-3.5 text-orange-500 fill-orange-500/25" />
              <span>{alreadyDone ? 'Выполнено сегодня ✓' : `+${challenge.xp} XP и стрик`}</span>
            </span>
          </div>
        </div>

        <p className="text-sm text-[var(--text-secondary)]">{challenge.prompt}</p>

        {challenge.code && (
          <pre className="cyber-soft overflow-x-auto rounded-lg px-3.5 py-2.5 font-mono text-xs text-[var(--text-primary)]">
            <code>{challenge.code}</code>
          </pre>
        )}

        <div className="grid gap-2 sm:grid-cols-2">
          {challenge.options.map((opt, idx) => {
            const isPicked = selected === idx;
            const isRightOption = idx === challenge.correctIndex;
            const highlightDone = alreadyDone && isRightOption;
            const highlightRight = checked && isRightOption && isCorrect;
            const highlightWrong = checked && isPicked && !isCorrect;

            return (
              <button
                key={idx}
                type="button"
                disabled={alreadyDone}
                onClick={() => handleAnswer(idx)}
                style={
                  highlightDone || highlightRight
                    ? { backgroundColor: 'var(--accent-bg)', color: 'var(--accent-text)' }
                    : undefined
                }
                className={`flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                  alreadyDone ? 'cursor-default' : 'cursor-pointer'
                } ${
                  highlightWrong
                    ? 'border-[var(--text-primary)] bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                    : 'border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:border-[var(--text-primary)]'
                }`}
              >
                <span className="font-mono">{opt}</span>
                {(highlightDone || highlightRight) && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />}
                {highlightWrong && <XCircle className="h-4 w-4 shrink-0 text-red-500" />}
              </button>
            );
          })}
        </div>

        {(checked || alreadyDone) && (
          <div className="cyber-soft flex items-start gap-2.5 rounded-lg px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
            <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-primary)]" />
            <div>
              <strong
                className={`font-mono ${
                  alreadyDone || isCorrect ? 'text-emerald-500' : 'text-red-500'
                }`}
              >
                {alreadyDone || isCorrect ? '[ ВЕРНО ] ' : '[ ПОПРОБУЙТЕ ЕЩЁ РАЗ ] '}
              </strong>
              {alreadyDone || isCorrect
                ? challenge.explanation
                : 'Подсказка: внимательно проверьте синтаксис или логику атаки и выберите другой вариант.'}
            </div>
          </div>
        )}
    </div>
  );

  if (compact) return card;

  return <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">{card}</section>;
}
