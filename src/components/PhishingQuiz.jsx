import { useEffect, useState } from 'react';
import { AlertTriangle, Award, CheckCircle2, MailWarning, RotateCcw, XCircle } from 'lucide-react';
import { getPhishingCases } from '../services/contentService';
import { getBestScore, saveQuizScore } from '../services/quizService';

export default function PhishingQuiz({ onQuizCompleted }) {
  const [cases, setCases] = useState([]);
  const [idx, setIdx] = useState(0);
  const [choice, setChoice] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [best, setBest] = useState(null);

  useEffect(() => {
    getPhishingCases().then(setCases);
    getBestScore().then(setBest);
  }, []);

  if (cases.length === 0) {
    return (
      <div className="cyber-card rounded-xl p-5 font-mono text-xs text-[var(--text-secondary)]">
        Загрузка сценариев тренажёра...
      </div>
    );
  }

  const current = cases[idx];

  const handleSelect = (guessPhishing) => {
    if (choice !== null) return;
    setChoice(guessPhishing);
    if (guessPhishing === current.isPhishing) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = async () => {
    if (idx + 1 < cases.length) {
      setIdx((prev) => prev + 1);
      setChoice(null);
    } else {
      setFinished(true);
      const saved = await saveQuizScore(score, cases.length);
      const updatedBest = await getBestScore();
      setBest(updatedBest);
      if (onQuizCompleted) onQuizCompleted(saved);
    }
  };

  const handleRestart = () => {
    setIdx(0);
    setChoice(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="cyber-card rounded-xl p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--status-warn)]">
            <MailWarning className="h-4 w-4" />
            <span>Тренажёр «Найди фишинговое письмо»</span>
          </div>
          <h3 className="mt-0.5 font-display text-lg font-bold text-[var(--text-primary)]">
            Анализ писем и сообщений ({cases.length} кейсов)
          </h3>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          {best && (
            <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-soft)] px-2.5 py-1 text-[var(--accent)]">
              Рекорд: {best.score}/{best.total}
            </span>
          )}
          {!finished && (
            <span
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
                borderColor: 'var(--accent)',
              }}
              className="rounded-md border px-2.5 py-1 font-semibold"
            >
              Кейс {idx + 1}/{cases.length}
            </span>
          )}
        </div>
      </div>

      {finished ? (
        <div className="py-6 text-center space-y-4">
          <div
            style={{ backgroundColor: 'var(--status-ok-soft)', color: 'var(--status-ok)' }}
            className="mx-auto flex h-12 w-12 items-center justify-center rounded-full"
          >
            <Award className="h-6 w-6" />
          </div>
          <div className="font-display text-2xl font-bold text-[var(--text-primary)]">
            Итог: {score} из {cases.length} ({Math.round((score / cases.length) * 100)}%)
          </div>
          <p className="mx-auto max-w-md text-xs text-[var(--text-secondary)]">
            {score >= 5
              ? 'Отличный результат! Вы уверенно выявляете поддельные домены и уловки социальной инженерии.'
              : 'Рекомендуем ещё раз просмотреть красные флаги и попробовать улучшить результат.'}
          </p>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Пройти заново</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="cyber-soft rounded-lg p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2 font-mono text-xs">
              <span className="font-semibold text-[var(--accent)]">{current.source}</span>
              <span className="text-[var(--text-secondary)]">От: {current.sender}</span>
            </div>
            <div className="font-display text-base font-semibold text-[var(--text-primary)]">
              {current.subject}
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{current.body}</p>
            <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 font-mono text-xs text-[var(--status-warn)] break-all">
              URL: {current.link}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={choice !== null}
              onClick={() => handleSelect(false)}
              style={
                choice === false
                  ? {
                      borderColor: 'var(--status-ok)',
                      backgroundColor: 'var(--status-ok-soft)',
                      color: 'var(--status-ok)',
                    }
                  : undefined
              }
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--status-ok)] transition-colors cursor-pointer"
            >
              Безопасно
            </button>
            <button
              type="button"
              disabled={choice !== null}
              onClick={() => handleSelect(true)}
              style={
                choice === true
                  ? {
                      borderColor: 'var(--status-danger)',
                      backgroundColor: 'var(--status-danger-soft)',
                      color: 'var(--status-danger)',
                    }
                  : undefined
              }
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--status-danger)] transition-colors cursor-pointer"
            >
              Фишинг
            </button>
          </div>

          {choice !== null && (
            <div
              style={{
                borderColor:
                  choice === current.isPhishing ? 'var(--status-ok)' : 'var(--status-danger)',
                backgroundColor:
                  choice === current.isPhishing
                    ? 'var(--status-ok-soft)'
                    : 'var(--status-danger-soft)',
              }}
              className="rounded-lg border p-4 space-y-2"
            >
              <div className="flex items-center gap-2 text-xs font-semibold">
                {choice === current.isPhishing ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-[var(--status-ok)]" />
                    <span className="text-[var(--status-ok)]">Верно!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-[var(--status-danger)]" />
                    <span className="text-[var(--status-danger)]">Ошибка классификации</span>
                  </>
                )}
              </div>

              <ul className="space-y-1 text-xs text-[var(--text-primary)]">
                {current.redFlags.map((flag, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-warn)]" />
                    <span>{flag}</span>
                  </li>
                ))}
              </ul>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleNext}
                  className="rounded-md bg-[var(--accent)] px-3.5 py-1.5 font-mono text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] cursor-pointer"
                >
                  {idx + 1 < cases.length ? 'Следующий кейс →' : 'Показать результат'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
