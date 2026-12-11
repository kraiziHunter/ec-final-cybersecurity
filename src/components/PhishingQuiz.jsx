import { useEffect, useState } from 'react';
import { AlertTriangle, Award, CheckCircle2, MailWarning, RotateCcw, XCircle } from 'lucide-react';
import { getPhishingCases } from '../services/contentService';
import { getBestScore, saveQuizScore } from '../services/quizService';

export default function PhishingQuiz() {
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
      <div className="cyber-card rounded-xl p-5 font-mono text-xs text-[#9CA3AF]">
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
      await saveQuizScore(score, cases.length);
      const updatedBest = await getBestScore();
      setBest(updatedBest);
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
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-[#F59E0B]">
            <MailWarning className="h-4 w-4" />
            <span>Тренажёр «Найди фишинговое письмо»</span>
          </div>
          <h3 className="mt-0.5 font-display text-lg font-bold text-[#F3F4F6]">
            Анализ писем и сообщений ({cases.length} кейсов)
          </h3>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          {best && (
            <span className="rounded-md border border-white/10 bg-[#0B0F17] px-2.5 py-1 text-[#06B6D4]">
              Рекорд: {best.score}/{best.total}
            </span>
          )}
          {!finished && (
            <span className="rounded-md border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-1 text-[#10B981]">
              Кейс {idx + 1}/{cases.length}
            </span>
          )}
        </div>
      </div>

      {finished ? (
        <div className="py-6 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#10B981]/15 text-[#10B981]">
            <Award className="h-6 w-6" />
          </div>
          <div className="font-display text-2xl font-bold text-[#F3F4F6]">
            Итог: {score} из {cases.length} ({Math.round((score / cases.length) * 100)}%)
          </div>
          <p className="mx-auto max-w-md text-xs text-[#9CA3AF]">
            {score >= 5
              ? 'Отличный результат! Вы уверенно выявляете поддельные домены и уловки социальной инженерии.'
              : 'Рекомендуем ещё раз просмотреть красные флаги и попробовать улучшить результат.'}
          </p>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-2 rounded-lg bg-[#10B981] px-4 py-2 text-xs font-semibold text-[#0B0F17] hover:bg-[#059669] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Пройти заново</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Карточка сообщения */}
          <div className="rounded-lg border border-white/10 bg-[#0B0F17] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2 font-mono text-xs">
              <span className="text-[#06B6D4]">{current.source}</span>
              <span className="text-[#9CA3AF]">От: {current.sender}</span>
            </div>
            <div className="font-display text-base font-semibold text-[#F3F4F6]">
              {current.subject}
            </div>
            <p className="text-xs leading-relaxed text-[#9CA3AF]">{current.body}</p>
            <div className="rounded border border-white/10 bg-[#111827] px-3 py-2 font-mono text-xs text-[#F59E0B] break-all">
              URL: {current.link}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={choice !== null}
              onClick={() => handleSelect(false)}
              className={`rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                choice === false
                  ? 'border-[#10B981] bg-[#10B981]/15 text-[#10B981]'
                  : 'border-white/10 bg-[#0B0F17] text-[#F3F4F6] hover:border-[#10B981]/60'
              }`}
            >
              Безопасно
            </button>
            <button
              type="button"
              disabled={choice !== null}
              onClick={() => handleSelect(true)}
              className={`rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                choice === true
                  ? 'border-[#EF4444] bg-[#EF4444]/15 text-[#EF4444]'
                  : 'border-white/10 bg-[#0B0F17] text-[#F3F4F6] hover:border-[#EF4444]/60'
              }`}
            >
              Фишинг
            </button>
          </div>

          {choice !== null && (
            <div
              className={`rounded-lg border p-4 space-y-2 ${
                choice === current.isPhishing
                  ? 'border-[#10B981]/40 bg-[#10B981]/10'
                  : 'border-[#EF4444]/40 bg-[#EF4444]/10'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-semibold">
                {choice === current.isPhishing ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                    <span className="text-[#10B981]">Верно!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-[#EF4444]" />
                    <span className="text-[#EF4444]">Ошибка классификации</span>
                  </>
                )}
              </div>

              <ul className="space-y-1 text-xs text-[#F3F4F6]">
                {current.redFlags.map((flag, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
                    <span>{flag}</span>
                  </li>
                ))}
              </ul>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleNext}
                  className="rounded-md bg-[#06B6D4] px-3.5 py-1.5 font-mono text-xs font-semibold text-[#0B0F17] hover:bg-[#0891B2] cursor-pointer"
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
