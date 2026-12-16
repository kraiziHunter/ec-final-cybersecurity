import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Flag,
  HelpCircle,
  Lock,
  Send,
  ShieldCheck,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  CTF_ARENA_CATEGORIES,
  CTF_CHALLENGES,
} from '../data/ctfChallenges';
import { getAllCtfChallenges, subscribeToAdminTasks } from '../services/adminTasksService';
import { calculateCtfPoints, getCtfRank, verifyCtfFlag } from '../services/ctfService';

export default function CtfArena({ user, solvedIds = [], onSolve }) {
  const [allChallenges, setAllChallenges] = useState(() => getAllCtfChallenges());
  const [categoryFilter, setCategoryFilter] = useState('Все');
  const [selectedId, setSelectedId] = useState(CTF_CHALLENGES[0].id);
  const [flagInput, setFlagInput] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [revealedHints, setRevealedHints] = useState({});
  const [copiedId, setCopiedId] = useState('');

  useEffect(() => {
    const unsub = subscribeToAdminTasks(() => {
      setAllChallenges(getAllCtfChallenges());
    });
    return () => unsub();
  }, []);

  const totalPoints = useMemo(
    () => allChallenges.reduce((sum, ch) => sum + (ch.points || 0), 0),
    [allChallenges]
  );

  const solvedSet = useMemo(() => new Set(solvedIds), [solvedIds]);
  const earnedPoints = useMemo(() => calculateCtfPoints(solvedIds), [solvedIds, allChallenges]);
  const solvedCount = useMemo(
    () => allChallenges.filter((ch) => solvedSet.has(ch.id)).length,
    [solvedSet, allChallenges]
  );
  const progressPct = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
  const rank = getCtfRank(solvedCount);

  const visibleChallenges = useMemo(
    () =>
      categoryFilter === 'Все'
        ? allChallenges
        : allChallenges.filter((ch) => ch.category === categoryFilter),
    [categoryFilter, allChallenges]
  );

  const activeChallenge =
    visibleChallenges.find((ch) => ch.id === selectedId) ||
    visibleChallenges[0] ||
    allChallenges[0];

  const isSolved = solvedSet.has(activeChallenge.id);
  const hintsShownCount = revealedHints[activeChallenge.id] || 0;

  const handleSelectChallenge = (id) => {
    setSelectedId(id);
    setFlagInput('');
    setFeedback(null);
  };

  const handleCategoryChange = (cat) => {
    setCategoryFilter(cat);
    const nextList =
      cat === 'Все' ? CTF_CHALLENGES : CTF_CHALLENGES.filter((ch) => ch.category === cat);
    if (nextList.length > 0 && !nextList.some((ch) => ch.id === selectedId)) {
      setSelectedId(nextList[0].id);
      setFlagInput('');
      setFeedback(null);
    }
  };

  const handleRevealHint = () => {
    setRevealedHints((prev) => {
      const current = prev[activeChallenge.id] || 0;
      const next = Math.min(current + 1, activeChallenge.hints.length);
      return { ...prev, [activeChallenge.id]: next };
    });
  };

  const handleCopyArtifact = async () => {
    try {
      await navigator.clipboard?.writeText(activeChallenge.artifact);
      setCopiedId(activeChallenge.id);
      setTimeout(() => setCopiedId(''), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSubmitFlag = async (e) => {
    e.preventDefault();
    if (verifying) return;

    setVerifying(true);
    try {
      const result = await verifyCtfFlag(activeChallenge.id, flagInput);
      setFeedback(result);
      if (result.valid) {
        if (!isSolved && onSolve) {
          await onSolve(activeChallenge.id);
        }
        setFlagInput('');
      }
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div id="ctf-arena" className="cyber-card scroll-mt-20 space-y-6 rounded-xl p-5 sm:p-6">
      {/* Заголовок и статистика арены */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-color)] pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-semibold text-[var(--text-primary)]">
            <Flag className="h-4 w-4" />
            <span>ИНТЕРАКТИВНАЯ МИНИ-CTF АРЕНА</span>
            <span className="cyber-soft rounded px-2 py-0.5 text-[10px]">
              SHA-256 VERIFICATION
            </span>
          </div>
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
            Практические задания Capture The Flag
          </h2>
          <p className="max-w-2xl text-xs leading-relaxed text-[var(--text-secondary)]">
            Решите 6 клиентских задач по категориям Web, Crypto, Forensics, OSINT и Decode. Флаги
            формата <code className="font-semibold text-[var(--text-primary)]">flag&#123;...&#125;</code>{' '}
            проверяются локально через SHA-256 (Web Crypto API) — ответы не хранятся в коде в
            открытом виде.
          </p>
        </div>

        <div className="cyber-soft min-w-0 sm:min-w-[230px] flex-1 space-y-2 rounded-xl p-4 sm:flex-none">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
              <Trophy className="h-3.5 w-3.5" />
              <span>{rank}</span>
            </span>
            <span className="font-bold text-[var(--text-primary)]">
              {earnedPoints} / {totalPoints} pts
            </span>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--border-color)]">
            <div
              className="h-full transition-all duration-300"
              style={{ width: `${progressPct}%`, backgroundColor: 'var(--mono-strong)' }}
            />
          </div>

          <div className="flex items-center justify-between font-mono text-[11px] text-[var(--text-secondary)]">
            <span>
              Решено: <strong className="text-[var(--text-primary)]">{solvedCount} / {allChallenges.length}</strong>
            </span>
            <span>{progressPct}%</span>
          </div>
        </div>
      </div>

      {!user && (
        <div className="cyber-soft flex flex-wrap items-center justify-between gap-3 rounded-lg px-4 py-2.5 text-xs">
          <span className="text-[var(--text-secondary)]">
            Обезличенный режим: прогресс CTF, стрики и XP автоматически сохраняются в этом браузере.
          </span>
        </div>
      )}

      {/* Фильтры по категориям */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Категории CTF">
        {CTF_ARENA_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={categoryFilter === cat}
            onClick={() => handleCategoryChange(cat)}
            className={`rounded-lg px-3 py-1.5 font-mono text-xs font-medium cursor-pointer ${
              categoryFilter === cat ? 'btn-primary' : 'btn-secondary'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Сетка: список заданий + рабочая консоль задания */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Список заданий */}
        <div className="space-y-2.5 lg:col-span-5">
          {visibleChallenges.map((ch) => {
            const active = ch.id === activeChallenge.id;
            const solved = solvedSet.has(ch.id);

            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => handleSelectChallenge(ch.id)}
                style={active ? { borderColor: 'var(--border-hover)' } : undefined}
                className={`w-full rounded-xl p-4 text-left transition-colors cursor-pointer ${
                  active ? 'cyber-soft' : 'cyber-card-interactive'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="font-semibold text-[var(--text-primary)]">
                    {ch.code} · {ch.category}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold">
                    {solved ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        <span className="text-emerald-500">[ РЕШЕНО ]</span>
                      </>
                    ) : (
                      <span className="text-red-500">+{ch.points} pts</span>
                    )}
                  </span>
                </div>

                <div className="mt-1.5 font-display text-sm font-bold text-[var(--text-primary)]">
                  {ch.title}
                </div>

                <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-[var(--text-muted)]">
                  <span>Сложность: {ch.difficulty}</span>
                  <span className={solved ? 'text-emerald-500 font-semibold' : 'text-red-500 font-semibold'}>
                    {solved ? `+${ch.points} pts получено` : 'Ожидает флаг'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Рабочая область выбранного задания */}
        <div className="cyber-soft flex flex-col justify-between space-y-5 rounded-xl p-5 lg:col-span-7">
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-color)] pb-3.5">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--text-muted)]">
                  <span className="font-semibold text-[var(--text-primary)]">
                    {activeChallenge.code}
                  </span>
                  <span>·</span>
                  <span>{activeChallenge.category}</span>
                  <span>·</span>
                  <span>{activeChallenge.difficulty}</span>
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-[var(--text-primary)]">
                  {activeChallenge.title}
                </h3>
              </div>

              <span
                className={`rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${
                  isSolved
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
                    : 'border-red-500/40 bg-red-500/10 text-red-500'
                }`}
              >
                {isSolved ? `[ РЕШЕНО · +${activeChallenge.points} ]` : `+${activeChallenge.points} pts`}
              </span>
            </div>

            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {activeChallenge.description}
            </p>

            {/* Артефакт задания */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-mono text-[11px] text-[var(--text-muted)]">
                <span>{activeChallenge.artifactLabel}</span>
                <button
                  type="button"
                  onClick={handleCopyArtifact}
                  className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {copiedId === activeChallenge.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      <span className="text-emerald-500">Скопировано</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Копировать</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="overflow-x-auto rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] p-3.5 font-mono text-xs leading-relaxed text-[var(--text-primary)] whitespace-pre-wrap break-all">
                {activeChallenge.artifact}
              </pre>
            </div>

            {/* Подсказки и ссылка на инструмент Cyber Lab */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {hintsShownCount < activeChallenge.hints.length && (
                  <button
                    type="button"
                    onClick={handleRevealHint}
                    className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px] font-medium cursor-pointer"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    <span>
                      Показать подсказку ({hintsShownCount + 1}/{activeChallenge.hints.length})
                    </span>
                  </button>
                )}

                {activeChallenge.toolLink && (
                  <Link
                    to={activeChallenge.toolLink.to}
                    className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px] font-medium"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>{activeChallenge.toolLink.label}</span>
                  </Link>
                )}
              </div>

              {hintsShownCount > 0 && (
                <div className="space-y-2">
                  {activeChallenge.hints.slice(0, hintsShownCount).map((hint, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]"
                    >
                      <span className="font-mono font-semibold text-[var(--text-primary)]">
                        Подсказка #{idx + 1}:{' '}
                      </span>
                      {hint}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Форма отправки флага */}
          <div className="space-y-3 border-t border-[var(--border-color)] pt-4">
            <form onSubmit={handleSubmitFlag} className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <label htmlFor="ctf-flag-input" className="sr-only">
                  Введите флаг
                </label>
                <input
                  id="ctf-flag-input"
                  type="text"
                  value={flagInput}
                  onChange={(e) => {
                    setFlagInput(e.target.value);
                    if (feedback) setFeedback(null);
                  }}
                  placeholder={isSolved ? 'Флаг уже сдан (можно перепроверить)' : 'flag{...}'}
                  autoComplete="off"
                  spellCheck="false"
                  className="cyber-input w-full rounded-lg px-3.5 py-2.5 font-mono text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={verifying}
                className="btn-primary inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 font-mono text-xs font-semibold disabled:opacity-60 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{verifying ? 'Проверка...' : 'Сдать флаг'}</span>
              </button>
            </form>

            {feedback && (
              <div
                className={`rounded-lg border bg-[var(--bg-primary)] px-3.5 py-2.5 font-mono text-xs ${
                  feedback.valid ? 'border-emerald-500/50' : 'border-red-500/50'
                }`}
              >
                <div
                  className={`flex items-center gap-2 font-semibold ${
                    feedback.valid ? 'text-emerald-500' : 'text-red-500'
                  }`}
                >
                  {feedback.valid ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 text-red-500" />
                  )}
                  <span>{feedback.message}</span>
                </div>
                {feedback.digest && (
                  <div className="mt-1 truncate text-[10px] text-[var(--text-muted)]">
                    SHA-256: {feedback.digest}
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center gap-1.5 font-mono text-[10px] text-[var(--text-muted)]">
              <Lock className="h-3 w-3 shrink-0" />
              <span>
                Целевой SHA-256:{' '}
                <code className="text-[var(--text-secondary)]">
                  {activeChallenge.flagSha256.slice(0, 16)}…
                </code>
              </span>
              {isSolved && (
                <span className="ml-auto inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Зачтено
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
