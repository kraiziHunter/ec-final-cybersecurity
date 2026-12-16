import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  FastForward,
  Flame,
  LogIn,
  Menu,
  Moon,
  Search,
  Snowflake,
  Sun,
  UserCheck,
  X,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useLanguage } from '../context/LanguageContext';
import { isLightTheme, useTheme } from '../context/ThemeContext';
import { COLLEGE_CONFIG } from '../data/collegeConfig';
import { isAdminUser } from '../services/config';
import { getWeekCalendar, simulateNextDay } from '../services/progressService';

const NAV_GROUPS = [
  {
    id: 'home',
    labelKey: 'nav.home',
    to: '/',
  },
  {
    id: 'learning',
    labelKey: 'nav.learning',
    items: [
      { to: '/curriculum', labelKey: 'nav.curriculum' },
      { to: '/learn', labelKey: 'nav.learn' },
      { to: '/cheatsheets', labelKey: 'nav.cheatsheets' },
      { to: '/about', labelKey: 'nav.about' },
      { to: '/teachers', labelKey: 'nav.teachers' },
    ],
  },
  {
    id: 'practice',
    labelKey: 'nav.practice',
    items: [
      { to: '/cyber-lab', labelKey: 'nav.cyberLab' },
      { to: '/projects', labelKey: 'nav.projects' },
    ],
  },
  {
    id: 'career-news',
    labelKey: 'nav.careerNews',
    items: [
      { to: '/career', labelKey: 'nav.career' },
      { to: '/news', labelKey: 'nav.news' },
    ],
  },
  {
    id: 'contacts',
    labelKey: 'nav.contacts',
    to: '/contacts',
  },
];

export default function Header({ progress, user, onOpenPalette }) {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileGroup, setMobileGroup] = useState('learning');
  const [streakOpen, setStreakOpen] = useState(false);
  const navRef = useRef(null);
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const isAdmin = isAdminUser(user);

  const streakDays = progress?.streakDays || 0;
  const bestStreak = progress?.bestStreak || 0;
  const xp = progress?.xp || 0;
  const completedToday = Boolean(progress?.completedToday);
  const freezeAvailable = progress?.freezeAvailable ?? 1;
  const weekDays = getWeekCalendar(progress || {});

  const isLight = isLightTheme(theme);
  const themeAriaLabel = isLight ? 'Переключить на тёмную тему' : 'Переключить на светлую тему';

  useEffect(() => {
    setOpenDropdown(null);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setStreakOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const isGroupActive = (group) => {
    if (group.to) return pathname === group.to;
    return group.items?.some((item) => pathname === item.to);
  };

  return (
    <header
      style={{ backgroundColor: 'var(--bg-header)' }}
      className="theme-transition sticky top-0 z-40 border-b border-[var(--border-color)]"
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6">
        {/* Бренд */}
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex min-w-0 items-center gap-2 text-[var(--text-primary)] sm:shrink-0 sm:gap-2.5"
        >
          <BrandLogo className="h-7 w-7 shrink-0 sm:h-8 sm:w-8" />
          <div className="min-w-0 leading-tight">
            <div className="truncate font-display text-xs font-bold tracking-tight text-[var(--text-primary)] sm:text-sm">
              {COLLEGE_CONFIG.departmentShort}
            </div>
            <div className="hidden truncate font-mono text-[10px] text-[var(--text-muted)] sm:block">
              {COLLEGE_CONFIG.institution}
            </div>
          </div>
        </Link>

        {/* Центральная навигация: ровно 5 пунктов */}
        <nav
          ref={navRef}
          className="hidden items-center gap-1 lg:flex"
          aria-label="Основная навигация"
        >
          {NAV_GROUPS.map((group) => {
            if (group.to) {
              return (
                <NavLink
                  key={group.id}
                  to={group.to}
                  end={group.to === '/'}
                  style={({ isActive }) =>
                    isActive
                      ? { backgroundColor: 'var(--accent-bg)', color: 'var(--accent-text)' }
                      : undefined
                  }
                  className="rounded px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
                >
                  {t(group.labelKey)}
                </NavLink>
              );
            }

            const active = isGroupActive(group);
            const isOpen = openDropdown === group.id;

            return (
              <div
                key={group.id}
                className="relative"
                onMouseEnter={() => setOpenDropdown(group.id)}
                onMouseLeave={() => setOpenDropdown((prev) => (prev === group.id ? null : prev))}
              >
                <button
                  type="button"
                  onClick={() => setOpenDropdown((prev) => (prev === group.id ? null : group.id))}
                  aria-expanded={isOpen}
                  style={
                    active
                      ? { backgroundColor: 'var(--accent-bg)', color: 'var(--accent-text)' }
                      : undefined
                  }
                  className="inline-flex items-center gap-1 rounded px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>{t(group.labelKey)}</span>
                  <ChevronDown
                    strokeWidth={1.75}
                    className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {isOpen && (
                  <div className="absolute top-full left-0 z-50 w-56 pt-1.5">
                    <div
                      style={{ backgroundColor: 'var(--bg-primary)' }}
                      className="cyber-card space-y-0.5 p-1.5 shadow-lg"
                    >
                      {group.items.map((sub) => (
                        <NavLink
                          key={sub.to}
                          to={sub.to}
                          onClick={() => setOpenDropdown(null)}
                          style={({ isActive }) =>
                            isActive
                              ? { backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }
                              : undefined
                          }
                          className="block rounded px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] transition-colors"
                        >
                          {t(sub.labelKey)}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Правый блок утилит */}
        <div className="relative flex shrink-0 items-center gap-1.5 sm:gap-2">
          {onOpenPalette && (
            <button
              type="button"
              onClick={onOpenPalette}
              title={t('header.search')}
              aria-label={t('header.search')}
              className="btn-secondary flex h-8 w-8 items-center justify-center rounded cursor-pointer sm:h-9 sm:w-9"
            >
              <Search strokeWidth={1.75} className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setStreakOpen((prev) => !prev)}
            aria-label="Прогресс и ударный режим"
            className={`inline-flex h-8 shrink-0 items-center gap-1 rounded px-2 font-mono text-[11px] font-semibold whitespace-nowrap cursor-pointer sm:h-9 sm:gap-1.5 sm:px-2.5 sm:text-xs ${
              completedToday ? 'btn-primary' : 'btn-secondary'
            }`}
          >
            <Flame strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0 text-orange-500 sm:h-4 sm:w-4" />
            <span>{streakDays} {t('header.days')}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={themeAriaLabel}
            title={themeAriaLabel}
            className="btn-secondary flex h-8 w-8 items-center justify-center rounded cursor-pointer sm:h-9 sm:w-9"
          >
            {isLight ? (
              <Moon strokeWidth={1.75} className="h-4 w-4" />
            ) : (
              <Sun strokeWidth={1.75} className="h-4 w-4" />
            )}
          </button>

          {user ? (
            <Link
              to="/dashboard"
              className="btn-primary hidden h-9 items-center gap-1.5 rounded px-3 text-xs font-semibold sm:inline-flex whitespace-nowrap"
            >
              <UserCheck strokeWidth={1.75} className="h-4 w-4" />
              <span>{user.fullName.split(' ')[0]}</span>
            </Link>
          ) : (
            <Link
              to="/auth"
              className="btn-primary hidden h-9 items-center gap-1.5 rounded px-3 text-xs font-semibold sm:inline-flex whitespace-nowrap"
            >
              <LogIn strokeWidth={1.75} className="h-4 w-4" />
              <span>{t('header.account')}</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={menuOpen}
            className="btn-secondary flex h-8 w-8 items-center justify-center rounded lg:hidden cursor-pointer sm:h-9 sm:w-9"
          >
            {menuOpen ? (
              <X strokeWidth={1.75} className="h-4 w-4" />
            ) : (
              <Menu strokeWidth={1.75} className="h-4 w-4" />
            )}
          </button>

          {streakOpen && (
            <div
              style={{ backgroundColor: 'var(--bg-primary)' }}
              className="cyber-card absolute top-12 right-0 z-50 w-72 max-w-[calc(100vw-2rem)] space-y-3 p-4 shadow-lg"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2">
                <span className="font-mono text-xs font-bold text-[var(--text-primary)]">
                  УДАРНЫЙ РЕЖИМ (STREAK)
                </span>
                <button
                  type="button"
                  onClick={() => setStreakOpen(false)}
                  aria-label="Закрыть виджет"
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X strokeWidth={1.75} className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center font-mono">
                <div className="cyber-soft rounded p-2">
                  <div className="text-[10px] text-[var(--text-muted)]">СТРИК</div>
                  <div className="text-sm font-bold text-[var(--text-primary)]">{streakDays} дн.</div>
                </div>
                <div className="cyber-soft rounded p-2">
                  <div className="text-[10px] text-[var(--text-muted)]">РЕКОРД</div>
                  <div className="text-sm font-bold text-[var(--text-primary)]">{bestStreak} дн.</div>
                </div>
                <div className="cyber-soft rounded p-2">
                  <div className="text-[10px] text-[var(--text-muted)]">ОПЫТ</div>
                  <div className="text-sm font-bold text-[var(--text-primary)]">{xp} XP</div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-muted)]">
                  <span>АКТИВНОСТЬ ЗА НЕДЕЛЮ</span>
                  <span
                    className={
                      completedToday ? 'font-semibold text-emerald-500' : 'font-semibold text-red-500'
                    }
                  >
                    {completedToday ? 'Сегодня ✓' : 'Ожидает практики'}
                  </span>
                </div>
                <div className="grid grid-cols-7 gap-1 font-mono text-[10px]">
                  {weekDays.map((day) => (
                    <div
                      key={day.date}
                      className={`flex flex-col items-center rounded border py-1 ${
                        day.completed
                          ? 'border-emerald-500/50 bg-emerald-500/10 font-bold text-emerald-500'
                          : day.frozen
                            ? 'border-sky-400/50 bg-sky-400/10 text-sky-400'
                            : day.isToday
                              ? 'border-red-500/60 bg-red-500/10 font-bold text-red-500'
                              : 'border-[var(--border-color)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <span>{day.label}</span>
                      <span>
                        {day.completed ? (
                          '✓'
                        ) : day.frozen ? (
                          <Snowflake strokeWidth={1.75} className="mt-0.5 h-3 w-3 text-sky-400" />
                        ) : (
                          '·'
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="cyber-soft flex items-center justify-between rounded px-2.5 py-2 font-mono text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                  <Snowflake strokeWidth={1.75} className="h-3.5 w-3.5 text-sky-400" />
                  <span>Заморозка стрика:</span>
                </span>
                <span className="font-bold text-[var(--text-primary)]">{freezeAvailable} / 1</span>
              </div>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => simulateNextDay()}
                  className="btn-secondary inline-flex w-full items-center justify-center gap-1.5 rounded px-3 py-2 font-mono text-[11px] font-semibold cursor-pointer"
                >
                  <FastForward strokeWidth={1.75} className="h-3.5 w-3.5" />
                  <span>Симулировать следующий день</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Мобильное меню (375px) со сворачиваемыми группами */}
      {menuOpen && (
        <div className="theme-transition border-t border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 lg:hidden">
          <nav className="space-y-1.5" aria-label="Мобильное меню">
            {NAV_GROUPS.map((group) => {
              if (group.to) {
                return (
                  <NavLink
                    key={group.id}
                    to={group.to}
                    end={group.to === '/'}
                    onClick={() => setMenuOpen(false)}
                    style={({ isActive }) =>
                      isActive
                        ? { backgroundColor: 'var(--accent-bg)', color: 'var(--accent-text)' }
                        : undefined
                    }
                    className="block rounded px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
                  >
                    {t(group.labelKey)}
                  </NavLink>
                );
              }

              const expanded = mobileGroup === group.id;
              return (
                <div key={group.id} className="rounded border border-[var(--border-color)]">
                  <button
                    type="button"
                    onClick={() => setMobileGroup(expanded ? null : group.id)}
                    className="flex w-full items-center justify-between px-3 py-2 text-sm font-medium text-[var(--text-primary)] cursor-pointer"
                  >
                    <span>{t(group.labelKey)}</span>
                    <ChevronDown
                      strokeWidth={1.75}
                      className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {expanded && (
                    <div className="space-y-1 border-t border-[var(--border-color)] bg-[var(--bg-secondary)] p-1.5">
                      {group.items.map((sub) => (
                        <NavLink
                          key={sub.to}
                          to={sub.to}
                          onClick={() => setMenuOpen(false)}
                          className="block rounded px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        >
                          {t(sub.labelKey)}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--border-color)] pt-3">
            <div className="cyber-soft inline-flex flex-1 items-center justify-center gap-1.5 rounded px-3 py-2 font-mono text-xs font-semibold text-[var(--text-primary)]">
              <Flame strokeWidth={1.75} className="h-4 w-4 text-orange-500" />
              <span>
                {streakDays} {t('header.days')} · {xp} XP
              </span>
            </div>

            <Link
              to={user ? '/dashboard' : '/auth'}
              onClick={() => setMenuOpen(false)}
              className="btn-primary inline-flex w-full items-center justify-center gap-1.5 rounded px-3 py-2 text-xs font-semibold"
            >
              {user ? (
                <UserCheck strokeWidth={1.75} className="h-4 w-4" />
              ) : (
                <LogIn strokeWidth={1.75} className="h-4 w-4" />
              )}
              <span>{user ? `Кабинет (${user.fullName.split(' ')[0]})` : 'Войти в кабинет'}</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
