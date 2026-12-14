import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bookmark,
  CheckCircle2,
  CheckSquare,
  Flag,
  LogOut,
  Save,
  Settings,
  Square,
  Trash2,
  Trophy,
  User,
} from 'lucide-react';
import { THEME_OPTIONS, useTheme } from '../context/ThemeContext';
import { CTF_CHALLENGES, CTF_TOTAL_POINTS } from '../data/ctfChallenges';
import {
  getUserDashboardData,
  logout,
  updateProfile,
  updateUserProgress,
} from '../services/authService';
import { calculateCtfPoints, getCtfRank } from '../services/ctfService';

const CHECKLIST_MODULES = [
  { id: 'mod_linux', label: 'Модуль 1: Администрирование Linux и Bash' },
  { id: 'mod_network', label: 'Модуль 2: Компьютерные сети и Wireshark' },
  { id: 'mod_appsec', label: 'Модуль 3: Безопасность веб-приложений (OWASP)' },
  { id: 'mod_crypto', label: 'Модуль 4: Прикладная криптография и JWT' },
];

const DASHBOARD_TABS = [
  { id: 'overview', label: 'Профиль и трек', icon: User },
  { id: 'progress', label: 'Cyber Lab & CTF', icon: Trophy },
  { id: 'saved', label: 'Закладки и заметки', icon: Bookmark },
  { id: 'settings', label: 'Настройки', icon: Settings },
];

export default function DashboardPage({ user, onAuthChange, onToggleBookmark }) {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('overview');
  const [bestQuiz, setBestQuiz] = useState(null);
  const [notes, setNotes] = useState(user?.progress?.notes || '');
  const [notesSaved, setNotesSaved] = useState(false);

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    if (!user) return;
    getUserDashboardData().then((res) => {
      if (res) {
        setBestQuiz(res.bestQuiz);
      }
    });
  }, [user]);

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const progress = user.progress || {};
  const checklist = progress.checklist || {};
  const bookmarks = progress.bookmarks || [];
  const studiedCount = (progress.studiedHygieneIds || []).length;
  const ctfSolvedIds = progress.ctfSolvedIds || [];
  const ctfSolvedSet = new Set(ctfSolvedIds);
  const ctfSolvedList = CTF_CHALLENGES.filter((ch) => ctfSolvedSet.has(ch.id));
  const ctfSolvedCount = ctfSolvedList.length;
  const ctfPoints = calculateCtfPoints(ctfSolvedIds);
  const ctfRank = getCtfRank(ctfSolvedCount);
  const ctfProgressPct = Math.round((ctfPoints / CTF_TOTAL_POINTS) * 100);

  const handleChecklistToggle = async (modId) => {
    const nextChecklist = { ...checklist, [modId]: !checklist[modId] };
    const updated = await updateUserProgress({ checklist: nextChecklist });
    if (updated) onAuthChange(updated);
  };

  const handleSaveNotes = async () => {
    const updated = await updateUserProgress({ notes });
    if (updated) {
      onAuthChange(updated);
      setNotesSaved(true);
      setTimeout(() => setNotesSaved(false), 1800);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const updated = await updateProfile({ fullName: fullName.trim() || user.fullName });
    if (updated) {
      onAuthChange(updated);
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 1800);
    }
  };

  const handleLogout = async () => {
    await logout();
    onAuthChange(null);
    navigate('/auth');
  };

  const badges = [
    {
      id: 'phish-hunter',
      title: 'Охотник на фишинг',
      desc: 'Результат фишинг-квиза от 80% и выше',
      unlocked: (bestQuiz?.percentage || 0) >= 80,
    },
    {
      id: 'crypto-enthusiast',
      title: 'Крипто-энтузиаст',
      desc: 'Использование SHA-256 / Base64 / JWT в Cyber Lab',
      unlocked: Boolean(progress.cryptoUsed),
    },
    {
      id: 'iron-password',
      title: 'Железный пароль',
      desc: 'Создан или проверен надёжный пароль в PasswordLab',
      unlocked: (progress.strongPasswordsFound || 0) > 0,
    },
    {
      id: 'ctf-first-blood',
      title: 'Первая кровь CTF',
      desc: 'Решите хотя бы 1 задание на мини-CTF арене',
      unlocked: ctfSolvedCount >= 1,
    },
    {
      id: 'ctf-flag-hunter',
      title: 'Охотник за флагами',
      desc: 'Решите 3 и более заданий на мини-CTF арене',
      unlocked: ctfSolvedCount >= 3,
    },
    {
      id: 'ctf-master',
      title: 'Мастер CTF-арены',
      desc: `Соберите все ${CTF_CHALLENGES.length} флагов (${CTF_TOTAL_POINTS} pts)`,
      unlocked: ctfSolvedCount >= CTF_CHALLENGES.length,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="cyber-card space-y-4 rounded-xl p-4">
            <div className="border-b border-[var(--border-color)] pb-3">
              <div className="font-mono text-[11px] font-semibold uppercase text-[var(--text-muted)]">
                {user.role}
              </div>
              <div className="mt-1 truncate font-display text-base font-bold text-[var(--text-primary)]">
                {user.fullName}
              </div>
              <div className="truncate text-xs text-[var(--text-secondary)]">{user.email}</div>
            </div>

            <nav className="flex flex-wrap gap-1.5 lg:flex-col" aria-label="Разделы кабинета">
              {DASHBOARD_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer ${
                      active ? 'btn-primary' : 'btn-secondary border-transparent'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        <div className="space-y-6 lg:col-span-9">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="cyber-card space-y-3 rounded-xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="font-display text-xl font-bold text-[var(--text-primary)]">
                      Обзор профиля
                    </h1>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Уровень: {user.grade} · ID: {user.id}
                    </p>
                  </div>
                  <span
                    style={{ backgroundColor: 'var(--accent-bg)', color: 'var(--accent-text)' }}
                    className="rounded-md px-3 py-1 font-mono text-xs font-semibold"
                  >
                    [ ACTIVE ]
                  </span>
                </div>
              </div>

              <div className="cyber-card space-y-4 rounded-xl p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    Чек-лист модулей обучения
                  </h2>
                  <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                    {CHECKLIST_MODULES.filter((d) => checklist[d.id]).length} /{' '}
                    {CHECKLIST_MODULES.length}
                  </span>
                </div>

                <div className="space-y-2">
                  {CHECKLIST_MODULES.map((mod) => {
                    const checked = Boolean(checklist[mod.id]);
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => handleChecklistToggle(mod.id)}
                        className="cyber-card-interactive flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm cursor-pointer"
                      >
                        {checked ? (
                          <CheckSquare className="h-4 w-4 shrink-0 text-emerald-500" />
                        ) : (
                          <Square className="h-4 w-4 shrink-0 text-red-500" />
                        )}
                        <span
                          className={
                            checked
                              ? 'font-medium text-[var(--text-muted)] line-through'
                              : 'text-[var(--text-primary)]'
                          }
                        >
                          {mod.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'progress' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="cyber-card rounded-xl p-5">
                  <div className="text-xs text-[var(--text-muted)]">Лучший балл в квизе</div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-[var(--text-primary)]">
                    {bestQuiz
                      ? `${bestQuiz.score}/${bestQuiz.total} (${bestQuiz.percentage}%)`
                      : 'Не пройден'}
                  </div>
                </div>
                <div className="cyber-card rounded-xl p-5">
                  <div className="text-xs text-[var(--text-muted)]">Проверено паролей</div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-[var(--text-primary)]">
                    {progress.passwordsChecked || 0}
                  </div>
                </div>
                <div className="cyber-card rounded-xl p-5">
                  <div className="text-xs text-[var(--text-muted)]">Модули кибергигиены</div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-[var(--text-primary)]">
                    {studiedCount} / 4
                  </div>
                </div>
                <div className="cyber-card rounded-xl p-5">
                  <div className="text-xs text-[var(--text-muted)]">Мини-CTF арена</div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-[var(--text-primary)]">
                    {ctfPoints} <span className="font-mono text-xs font-semibold text-[var(--text-muted)]">/ {CTF_TOTAL_POINTS} pts</span>
                  </div>
                </div>
              </div>

              <div className="cyber-card space-y-4 rounded-xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--text-primary)]">
                      <Flag className="h-4 w-4" />
                      <span>ПРОГРЕСС CTF-АРЕНЫ · РАНГ: {ctfRank.toUpperCase()}</span>
                    </div>
                    <h2 className="mt-1 font-display text-lg font-bold text-[var(--text-primary)]">
                      Решено задач: {ctfSolvedCount} из {CTF_CHALLENGES.length}
                    </h2>
                  </div>

                  <Link
                    to="/projects#ctf-arena"
                    className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
                  >
                    <span>Открыть CTF-арену</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--border-color)]">
                  <div
                    className="h-full transition-all duration-300"
                    style={{ width: `${ctfProgressPct}%`, backgroundColor: 'var(--mono-strong)' }}
                  />
                </div>

                {ctfSolvedList.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {ctfSolvedList.map((ch) => (
                      <span
                        key={ch.id}
                        className="cyber-soft inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--text-primary)]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        <span>
                          {ch.code}: {ch.title} (+{ch.points})
                        </span>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[var(--text-secondary)]">
                    Пока ни один флаг не сдан. Перейдите в раздел «Проекты и CTF», чтобы решить
                    первую задачу и открыть бейдж «Первая кровь CTF».
                  </p>
                )}
              </div>

              <div className="cyber-card space-y-4 rounded-xl p-6">
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  Достижения и бейджи
                </h2>
                <div className="grid gap-4 sm:grid-cols-3">
                  {badges.map((badge) => (
                    <div
                      key={badge.id}
                      style={badge.unlocked ? { borderColor: 'var(--border-hover)' } : undefined}
                      className="cyber-soft rounded-xl p-4"
                    >
                      <div className="flex items-center justify-between">
                        <Award
                          className={`h-5 w-5 ${
                            badge.unlocked
                              ? 'text-[var(--text-primary)]'
                              : 'text-[var(--text-muted)]'
                          }`}
                        />
                        <span className="font-mono text-[10px] font-semibold uppercase text-[var(--text-primary)]">
                          {badge.unlocked ? '[ ОТКРЫТО ]' : '[ ЗАКРЫТО ]'}
                        </span>
                      </div>
                      <div className="mt-2 font-display text-sm font-bold text-[var(--text-primary)]">
                        {badge.title}
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">{badge.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'saved' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="cyber-card space-y-4 rounded-xl p-6">
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  Сохранённые материалы ({bookmarks.length})
                </h2>
                {bookmarks.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)]">
                    Закладок пока нет. Нажмите на иконку закладки в разделах «Программа» или
                    «Новости».
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {bookmarks.map((item) => (
                      <div
                        key={item.id}
                        className="cyber-soft flex items-center justify-between gap-3 rounded-lg p-3"
                      >
                        <Link to={item.url} className="min-w-0 hover:underline">
                          <div className="font-mono text-[10px] font-semibold text-[var(--text-muted)]">
                            {item.type} · {item.id}
                          </div>
                          <div className="truncate text-xs font-semibold text-[var(--text-primary)]">
                            {item.title}
                          </div>
                        </Link>
                        {onToggleBookmark && (
                          <button
                            type="button"
                            onClick={() => onToggleBookmark(item)}
                            aria-label={`Удалить ${item.id}`}
                            className="btn-secondary shrink-0 rounded p-1.5 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="cyber-card space-y-4 rounded-xl p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    Личные заметки
                  </h2>
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{notesSaved ? 'Сохранено' : 'Сохранить'}</span>
                  </button>
                </div>
                <textarea
                  rows={7}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="cyber-input w-full rounded-lg p-3 font-mono text-xs leading-relaxed"
                />
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="cyber-card space-y-4 p-6">
                <div className="flex items-center justify-between gap-2 border-b border-[var(--border-color)] pb-3">
                  <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                    Тема оформления
                  </h2>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    Автосохранение
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {THEME_OPTIONS.map((opt) => {
                    const active = theme === opt.id;
                    const p = opt.preview;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setTheme(opt.id)}
                        style={
                          active
                            ? {
                                borderColor: 'var(--accent-bg)',
                                boxShadow: '0 0 0 1px var(--accent-bg)',
                              }
                            : undefined
                        }
                        className="cyber-card-interactive flex flex-col gap-3 p-3 text-left cursor-pointer"
                      >
                        {/* Мини-превью интерфейса (UI-скелетон) */}
                        <div
                          className="w-full overflow-hidden rounded-[3px] border"
                          style={{
                            backgroundColor: p.base,
                            borderColor: p.border,
                          }}
                        >
                          <div
                            className="flex items-center justify-between border-b px-2 py-1"
                            style={{
                              backgroundColor: p.surface,
                              borderColor: p.border,
                            }}
                          >
                            <div className="flex items-center gap-1">
                              <span
                                className="h-1.5 w-1.5 rounded-full"
                                style={{ backgroundColor: p.muted }}
                              />
                              <span
                                className="h-1.5 w-1.5 rounded-full"
                                style={{ backgroundColor: p.muted, opacity: 0.6 }}
                              />
                            </div>
                            <span
                              className="h-1.5 w-6 rounded-[1px]"
                              style={{ backgroundColor: p.muted, opacity: 0.5 }}
                            />
                          </div>
                          <div
                            className="space-y-1.5 p-2"
                            style={{ backgroundColor: p.elevated }}
                          >
                            <div
                              className="h-1.5 w-3/4 rounded-[1px]"
                              style={{ backgroundColor: p.text, opacity: 0.85 }}
                            />
                            <div
                              className="h-1.5 w-1/2 rounded-[1px]"
                              style={{ backgroundColor: p.muted, opacity: 0.7 }}
                            />
                            <div className="pt-0.5">
                              <span
                                className="inline-block h-2.5 w-9 rounded-[2px]"
                                style={{ backgroundColor: p.accent }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                              <span className="truncate">{opt.label}</span>
                              <span className="shrink-0 font-mono text-[10px] font-normal text-[var(--text-muted)]">
                                · {opt.subtitle}
                              </span>
                            </div>
                            <div className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]">
                              {opt.desc}
                            </div>
                          </div>

                          {active && (
                            <span
                              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px]"
                              style={{
                                backgroundColor: 'var(--accent-bg)',
                                color: 'var(--accent-text)',
                              }}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="cyber-card space-y-6 rounded-xl p-6">
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  Настройки аккаунта
                </h2>

                <form onSubmit={handleSaveProfile} className="max-w-md space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)]">
                      Никнейм / Имя профиля
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="cyber-input mt-1 w-full rounded-lg px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="submit"
                      className="btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>{profileSaved ? 'Изменения сохранены' : 'Сохранить профиль'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="btn-secondary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Выйти из аккаунта</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
