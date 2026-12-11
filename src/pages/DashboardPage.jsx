import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  Award,
  Bookmark,
  CheckCircle2,
  CheckSquare,
  LogOut,
  Save,
  Settings,
  Square,
  Trash2,
  Trophy,
  User,
} from 'lucide-react';
import {
  getUserDashboardData,
  logout,
  updateProfile,
  updateUserProgress,
} from '../services/authService';

const CHECKLIST_DOCS = [
  { id: 'doc_edu', label: 'Аттестат или свидетельство об образовании' },
  { id: 'doc_id', label: 'Копия паспорта или свидетельства о рождении' },
  { id: 'doc_med', label: 'Медицинская справка (форма 086-У)' },
  { id: 'doc_photo', label: 'Фотографии 3×4 (6 шт.)' },
];

const DASHBOARD_TABS = [
  { id: 'overview', label: 'Профиль и заявка', icon: User },
  { id: 'progress', label: 'Cyber Lab & CTF', icon: Trophy },
  { id: 'saved', label: 'Закладки и заметки', icon: Bookmark },
  { id: 'settings', label: 'Настройки', icon: Settings },
];

export default function DashboardPage({ user, onAuthChange, onToggleBookmark }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [dashData, setDashData] = useState({ applications: [], bestQuiz: null });
  const [notes, setNotes] = useState(user?.progress?.notes || '');
  const [notesSaved, setNotesSaved] = useState(false);

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
  });
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    if (!user) return;
    getUserDashboardData().then((res) => {
      if (res) {
        setDashData({ applications: res.applications, bestQuiz: res.bestQuiz });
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

  const handleChecklistToggle = async (docId) => {
    const nextChecklist = { ...checklist, [docId]: !checklist[docId] };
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
    const updated = await updateProfile(profileForm);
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
      unlocked: (dashData.bestQuiz?.percentage || 0) >= 80,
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
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Боковая навигация (табы на мобильных) */}
        <aside className="lg:col-span-3">
          <div className="cyber-card rounded-xl p-4 space-y-4">
            <div className="border-b border-[var(--border-subtle)] pb-3">
              <div className="font-mono text-[11px] font-semibold uppercase text-[var(--accent)]">
                {user.role}
              </div>
              <div className="mt-1 font-display text-base font-bold text-[var(--text-primary)] truncate">
                {user.fullName}
              </div>
              <div className="text-xs text-[var(--text-secondary)] truncate">{user.email}</div>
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
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--accent-soft)',
                            color: 'var(--accent)',
                            borderColor: 'var(--accent)',
                          }
                        : undefined
                    }
                    className="flex items-center gap-2.5 rounded-lg border border-transparent px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-soft)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Основная область */}
        <div className="space-y-6 lg:col-span-9">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="cyber-card rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="font-display text-xl font-bold text-[var(--text-primary)]">
                      Обзор профиля и статус заявки
                    </h1>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Уровень / база: {user.grade} · ID: {user.id}
                    </p>
                  </div>
                  <span
                    style={{
                      backgroundColor: 'var(--status-ok-soft)',
                      color: 'var(--status-ok)',
                      borderColor: 'var(--status-ok)',
                    }}
                    className="rounded-md border px-3 py-1 font-mono text-xs font-semibold"
                  >
                    {user.applicationStatus}
                  </span>
                </div>

                {dashData.applications.length > 0 && (
                  <div className="cyber-soft rounded-lg p-3.5 text-xs">
                    <div className="font-semibold text-[var(--text-primary)]">
                      Последняя поданная заявка: {dashData.applications[0].id}
                    </div>
                    <div className="mt-1 text-[var(--text-secondary)]">
                      {dashData.applications[0].message}
                    </div>
                  </div>
                )}
              </div>

              {/* Чек-лист документов */}
              <div className="cyber-card rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    Чек-лист документов
                  </h2>
                  <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                    {CHECKLIST_DOCS.filter((d) => checklist[d.id]).length} / {CHECKLIST_DOCS.length}
                  </span>
                </div>

                <div className="space-y-2">
                  {CHECKLIST_DOCS.map((doc) => {
                    const checked = Boolean(checklist[doc.id]);
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => handleChecklistToggle(doc.id)}
                        style={
                          checked
                            ? {
                                borderColor: 'var(--status-ok)',
                                backgroundColor: 'var(--status-ok-soft)',
                              }
                            : undefined
                        }
                        className="cyber-soft flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm transition-colors cursor-pointer"
                      >
                        {checked ? (
                          <CheckSquare className="h-4 w-4 shrink-0 text-[var(--status-ok)]" />
                        ) : (
                          <Square className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
                        )}
                        <span
                          className={
                            checked
                              ? 'font-medium text-[var(--status-ok)] line-through'
                              : 'text-[var(--text-primary)]'
                          }
                        >
                          {doc.label}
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
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="cyber-card rounded-xl p-5">
                  <div className="text-xs text-[var(--text-secondary)]">Лучший балл в квизе</div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-[var(--accent)]">
                    {dashData.bestQuiz
                      ? `${dashData.bestQuiz.score}/${dashData.bestQuiz.total} (${dashData.bestQuiz.percentage}%)`
                      : 'Не пройден'}
                  </div>
                </div>
                <div className="cyber-card rounded-xl p-5">
                  <div className="text-xs text-[var(--text-secondary)]">Проверено паролей</div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-[var(--text-primary)]">
                    {progress.passwordsChecked || 0}
                  </div>
                </div>
                <div className="cyber-card rounded-xl p-5">
                  <div className="text-xs text-[var(--text-secondary)]">Модули кибергигиены</div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-[var(--status-ok)]">
                    {studiedCount} / 4
                  </div>
                </div>
              </div>

              <div className="cyber-card rounded-xl p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  Достижения и бейджи
                </h2>
                <div className="grid gap-4 sm:grid-cols-3">
                  {badges.map((badge) => (
                    <div
                      key={badge.id}
                      style={
                        badge.unlocked
                          ? {
                              borderColor: 'var(--accent)',
                              backgroundColor: 'var(--accent-soft)',
                            }
                          : undefined
                      }
                      className="cyber-soft rounded-xl p-4"
                    >
                      <div className="flex items-center justify-between">
                        <Award
                          className="h-5 w-5"
                          style={{
                            color: badge.unlocked ? 'var(--accent)' : 'var(--text-secondary)',
                          }}
                        />
                        <span className="font-mono text-[10px] font-semibold uppercase text-[var(--text-secondary)]">
                          {badge.unlocked ? 'Открыто' : 'Заблокировано'}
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
              <div className="cyber-card rounded-xl p-6 space-y-4">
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
                        <Link to={item.url} className="min-w-0 hover:text-[var(--accent)]">
                          <div className="font-mono text-[10px] font-semibold text-[var(--accent)]">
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
                            className="shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--status-danger)] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="cyber-card rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    Личные заметки
                  </h2>
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] cursor-pointer"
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
            <div className="cyber-card rounded-xl p-6 space-y-6">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Настройки аккаунта
              </h2>

              <form onSubmit={handleSaveProfile} className="max-w-md space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    ФИО
                  </label>
                  <input
                    type="text"
                    value={profileForm.fullName}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, fullName: e.target.value }))
                    }
                    className="cyber-input mt-1 w-full rounded-lg px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    Телефон (+996...)
                  </label>
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                    className="cyber-input mt-1 w-full rounded-lg px-3.5 py-2.5 font-mono text-sm"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{profileSaved ? 'Изменения сохранены' : 'Сохранить профиль'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                    style={{
                      borderColor: 'var(--status-danger)',
                      color: 'var(--status-danger)',
                    }}
                    className="inline-flex items-center gap-2 rounded-lg border bg-transparent px-4 py-2 text-xs font-semibold hover:opacity-80 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Выйти из аккаунта</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
