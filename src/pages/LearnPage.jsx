import { useState } from 'react';
import { BookOpen, CheckCircle2, Clock, Copy, Check, Terminal } from 'lucide-react';
import { LEARNING_MODULES } from '../data/learningModules';
import { recordXpActivity } from '../services/progressService';

export default function LearnPage({ progress }) {
  const [activeId, setActiveId] = useState(LEARNING_MODULES[0].id);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState({});
  const [copiedCmd, setCopiedCmd] = useState('');

  const completedSet = new Set(progress?.completedModules || []);
  const activeModule = LEARNING_MODULES.find((m) => m.id === activeId) || LEARNING_MODULES[0];
  const isCompleted = completedSet.has(activeModule.id);
  const moduleAnswers = answers[activeModule.id] || {};
  const isSubmitted = Boolean(submitted[activeModule.id]);

  const correctCount = activeModule.quiz.reduce((acc, q, idx) => {
    return acc + (moduleAnswers[idx] === q.correctIndex ? 1 : 0);
  }, 0);
  const allCorrect = correctCount === activeModule.quiz.length;

  const handleSelectOption = (qIdx, optIdx) => {
    setAnswers((prev) => ({
      ...prev,
      [activeModule.id]: {
        ...(prev[activeModule.id] || {}),
        [qIdx]: optIdx,
      },
    }));
    setSubmitted((prev) => ({ ...prev, [activeModule.id]: false }));
  };

  const handleSubmitQuiz = () => {
    setSubmitted((prev) => ({ ...prev, [activeModule.id]: true }));
    if (allCorrect && !isCompleted) {
      recordXpActivity(activeModule.xpReward || 40, { moduleId: activeModule.id });
    }
  };

  const handleCopy = async (cmd) => {
    await navigator.clipboard?.writeText(cmd);
    setCopiedCmd(cmd);
    setTimeout(() => setCopiedCmd(''), 1400);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div className="border-b border-[var(--border-color)] pb-5">
        <div className="cyber-soft inline-flex items-center gap-2 rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
          <BookOpen className="h-3.5 w-3.5" />
          <span>УЧЕБНЫЕ МОДУЛИ // {completedSet.size} ИЗ {LEARNING_MODULES.length} ПРОЙДЕНО</span>
        </div>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
          Учебные модули и конспекты
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-[var(--text-secondary)]">
          Изучите структурированные конспекты с примерами команд и пройдите мини-тест в конце модуля,
          чтобы получить XP и продлить ежедневный стрик.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="space-y-2 lg:col-span-4">
          {LEARNING_MODULES.map((mod) => {
            const done = completedSet.has(mod.id);
            const active = mod.id === activeModule.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setActiveId(mod.id)}
                className={`cyber-card-interactive flex w-full items-start justify-between gap-3 rounded-xl p-4 text-left cursor-pointer ${
                  active ? 'border-[var(--text-primary)]' : ''
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--text-muted)]">
                    <span>МОДУЛЬ {mod.number}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {mod.duration}
                    </span>
                  </div>
                  <div className="font-display text-sm font-bold text-[var(--text-primary)]">
                    {mod.title}
                  </div>
                </div>
                {done ? (
                  <span
                    style={{ backgroundColor: 'var(--accent-bg)', color: 'var(--accent-text)' }}
                    className="shrink-0 rounded px-2 py-0.5 font-mono text-[10px] font-semibold"
                  >
                    Пройдено ✓
                  </span>
                ) : (
                  <span className="cyber-soft shrink-0 rounded px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                    +{mod.xpReward} XP
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        <div className="space-y-6 lg:col-span-8">
          <div className="cyber-card rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-4">
              <div>
                <div className="font-mono text-xs text-[var(--text-muted)]">
                  МОДУЛЬ {activeModule.number} · {activeModule.duration}
                </div>
                <h2 className="mt-1 font-display text-xl font-bold text-[var(--text-primary)]">
                  {activeModule.title}
                </h2>
              </div>
              {isCompleted && (
                <span
                  style={{ backgroundColor: 'var(--accent-bg)', color: 'var(--accent-text)' }}
                  className="inline-flex items-center gap-1.5 rounded-md px-3 py-1 font-mono text-xs font-semibold"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Пройдено ✓</span>
                </span>
              )}
            </div>

            <p className="text-sm text-[var(--text-secondary)]">{activeModule.summary}</p>

            <div className="space-y-4">
              {activeModule.sections.map((sec, sIdx) => (
                <div key={sIdx} className="cyber-soft rounded-lg p-4 space-y-3">
                  <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                    {sec.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{sec.text}</p>
                  <div className="space-y-2">
                    {sec.commands.map((c, cIdx) => (
                      <div
                        key={cIdx}
                        className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] p-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <code className="font-mono text-xs font-semibold text-[var(--text-primary)] break-all">
                            {c.cmd}
                          </code>
                          <button
                            type="button"
                            onClick={() => handleCopy(c.cmd)}
                            className="btn-secondary shrink-0 inline-flex items-center gap-1 rounded px-2 py-1 font-mono text-[10px] cursor-pointer"
                          >
                            {copiedCmd === c.cmd ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                            <span>{copiedCmd === c.cmd ? 'Скопировано' : 'Копия'}</span>
                          </button>
                        </div>
                        <div className="mt-1 text-[11px] text-[var(--text-muted)]">{c.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="cyber-card rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--text-primary)]">
                <Terminal className="h-4 w-4" />
                <span>МИНИ-ТЕСТ ПО МОДУЛЮ ({activeModule.quiz.length} вопроса)</span>
              </div>
              <span className="font-mono text-xs text-[var(--text-muted)]">
                Награда: +{activeModule.xpReward} XP
              </span>
            </div>

            <div className="space-y-4">
              {activeModule.quiz.map((q, qIdx) => {
                const picked = moduleAnswers[qIdx];
                return (
                  <div key={qIdx} className="cyber-soft rounded-lg p-4 space-y-2.5">
                    <div className="text-xs font-semibold text-[var(--text-primary)]">
                      {qIdx + 1}. {q.question}
                    </div>
                    <div className="space-y-1.5">
                      {q.options.map((opt, optIdx) => {
                        const activeOpt = picked === optIdx;
                        const showResult = isSubmitted && activeOpt;
                        const isRight = optIdx === q.correctIndex;
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => handleSelectOption(qIdx, optIdx)}
                            style={
                              activeOpt
                                ? { backgroundColor: 'var(--accent-bg)', color: 'var(--accent-text)' }
                                : undefined
                            }
                            className="flex w-full items-center justify-between rounded-md border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-left text-xs text-[var(--text-primary)] cursor-pointer"
                          >
                            <span>{opt}</span>
                            {showResult && (
                              <span className="font-mono text-[10px] font-bold">
                                {isRight ? 'ВЕРНО' : 'ОШИБКА'}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {isSubmitted && (
                      <div className="text-[11px] text-[var(--text-secondary)]">
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={handleSubmitQuiz}
                className="btn-primary rounded-lg px-4 py-2 font-mono text-xs font-semibold cursor-pointer"
              >
                Проверить тест
              </button>

              {isSubmitted && (
                <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                  Результат: {correctCount} / {activeModule.quiz.length}{' '}
                  {allCorrect ? '· Модуль засчитан ✓' : '· Исправьте ошибки и проверьте снова'}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
