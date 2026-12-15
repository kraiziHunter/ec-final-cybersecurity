import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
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
import BrandMark from './BrandMark';
import { isLightTheme, useTheme } from '../context/ThemeContext';
import { COLLEGE_CONFIG } from '../data/collegeConfig';
import { isAdminUser } from '../services/config';
import { getWeekCalendar, simulateNextDay } from '../services/progressService';

const NAV_LINKS = [
  { to: '/', label: 'Главная' },
  { to: '/learn', label: 'Модули' },
  { to: '/cheatsheets', label: 'Шпаргалки' },
  { to: '/cyber-lab', label: 'Cyber Lab' },
  { to: '/curriculum', label: 'Программа' },
  { to: '/career', label: 'Карьера' },
  { to: '/projects', label: 'Проекты и CTF' },
  { to: '/news', label: 'Новости' },
  { to: '/contacts', label: 'Контакты' },
];

export default function Header({ progress, user, onOpenPalette }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [streakOpen, setStreakOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const isAdmin = isAdminUser(user);
  const navItems = isAdmin ? [...NAV_LINKS, { to: '/admin', label: 'Админ' }] : NAV_LINKS;

  const streakDays = progress?.streakDays || 0;
  const bestStreak = progress?.bestStreak || 0;
  const xp = progress?.xp || 0;
  const completedToday = Boolean(progress?.completedToday);
  const freezeAvailable = progress?.freezeAvailable ?? 1;
  const weekDays = getWeekCalendar(progress || {});

  const isLight = isLightTheme(theme);
  const themeAriaLabel =
    isLight ? 'Переключить на тёмную тему' : 'Переключить на светлую тему';

  return (
    <header
      style={{ backgroundColor: 'var(--bg-header)' }}
      className="theme-transition sticky top-0 z-40 border-b border-[var(--border-color)]"
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex shrink-0 items-center gap-2.5 text-[var(--text-primary)]"
        >
          <BrandMark className="h-8 w-8 shrink-0" />
          <div className="leading-tight">
            <div className="font-display text-sm font-bold tracking-tight text-[var(--text-primary)]">
              {COLLEGE_CONFIG.departmentShort}
            </div>
            <div className="font-mono text-[10px] text-[var(--text-muted)]">
              {COLLEGE_CONFIG.institution}
            </div>
          </div>
        </Link>

        {/* Десктопная навигация */}
        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Основная навигация">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              style={({ isActive }) =>
                isActive
                  ? { backgroundColor: 'var(--accent-bg)', color: 'var(--accent-text)' }
                  : undefined
              }
              className="rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="relative flex items-center gap-2">
          {onOpenPalette && (
            <button
              type="button"
              onClick={onOpenPalette}
              aria-label="Быстрый поиск (Ctrl+K)"
              title="Быстрый поиск по порталу (Ctrl+K)"
              className="btn-secondary inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 font-mono text-xs cursor-pointer"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden md:inline text-[10px] text-[var(--text-muted)]">Ctrl+K</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setStreakOpen((prev) => !prev)}
            aria-label="Прогресс и ударный режим"
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 font-mono text-xs font-semibold cursor-pointer ${
              completedToday ? 'btn-primary' : 'btn-secondary'
            }`}
          >
            <Flame className="h-3.5 w-3.5 shrink-0 text-orange-500 fill-orange-500/25" />
            <span>
              {streakDays} дн. · {xp} XP
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={themeAriaLabel}
            title={themeAriaLabel}
            className="btn-secondary flex h-9 w-9 items-center justify-center rounded-md cursor-pointer"
          >
            {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          {user ? (
            <Link
              to="/dashboard"
              className="btn-primary hidden items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold sm:inline-flex whitespace-nowrap"
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>{user.fullName.split(' ')[0]}</span>
            </Link>
          ) : (
            <Link
              to="/auth"
              className="btn-primary hidden items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold sm:inline-flex whitespace-nowrap"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Кабинет</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={menuOpen}
            className="btn-secondary flex h-9 w-9 items-center justify-center rounded-md xl:hidden cursor-pointer"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          {streakOpen && (
            <div
              style={{ backgroundColor: 'var(--bg-primary)' }}
              className="cyber-card absolute top-12 right-0 z-50 w-72 rounded-xl p-4 shadow-lg space-y-3"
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
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center font-mono">
                <div className="cyber-soft rounded-lg p-2">
                  <div className="text-[10px] text-[var(--text-muted)]">СТРИК</div>
                  <div className="text-sm font-bold text-[var(--text-primary)]">{streakDays} дн.</div>
                </div>
                <div className="cyber-soft rounded-lg p-2">
                  <div className="text-[10px] text-[var(--text-muted)]">РЕКОРД</div>
                  <div className="text-sm font-bold text-[var(--text-primary)]">{bestStreak} дн.</div>
                </div>
                <div className="cyber-soft rounded-lg p-2">
                  <div className="text-[10px] text-[var(--text-muted)]">ОПЫТ</div>
                  <div className="text-sm font-bold text-[var(--text-primary)]">{xp} XP</div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-muted)]">
                  <span>АКТИВНОСТЬ ЗА НЕДЕЛЮ</span>
                  <span className={completedToday ? 'font-semibold text-emerald-500' : 'font-semibold text-red-500'}>
                    {completedToday ? 'Сегодня ✓' : 'Ожидает практики'}
                  </span>
                </div>
                <div className="grid grid-cols-7 gap-1 font-mono text-[10px]">
                  {weekDays.map((day) => (
                    <div
                      key={day.date}
                      className={`flex flex-col items-center rounded border py-1 ${
                        day.completed
                          ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-500 font-bold'
                          : day.frozen
                            ? 'border-sky-400/50 bg-sky-400/10 text-sky-400'
                            : day.isToday
                              ? 'border-red-500/60 bg-red-500/10 text-red-500 font-bold'
                              : 'border-[var(--border-color)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <span>{day.label}</span>
                      <span>
                        {day.completed ? '✓' : day.frozen ? <Snowflake className="mt-0.5 h-3 w-3 text-sky-400" /> : '·'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="cyber-soft flex items-center justify-between rounded-lg px-2.5 py-2 font-mono text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                  <Snowflake className="h-3.5 w-3.5 text-sky-400" />
                  <span>Заморозка стрика:</span>
                </span>
                <span className="font-bold text-[var(--text-primary)]">{freezeAvailable} / 1</span>
              </div>

              {isAdmin && (
              <button
                type="button"
                onClick={() => simulateNextDay()}
                className="btn-secondary inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 font-mono text-[11px] font-semibold cursor-pointer"
              >
                <FastForward className="h-3.5 w-3.5" />
                <span>Симулировать следующий день</span>
              </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Мобильное меню */}
      {menuOpen && (
        <div className="theme-transition border-t border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 xl:hidden">
          <nav className="grid gap-1 sm:grid-cols-2" aria-label="Мобильное меню">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMenuOpen(false)}
                style={({ isActive }) =>
                  isActive
                    ? { backgroundColor: 'var(--accent-bg)', color: 'var(--accent-text)' }
                    : undefined
                }
                className="rounded-md px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--border-color)] pt-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={themeAriaLabel}
              className="btn-secondary inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium cursor-pointer"
            >
              {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              <span>{isLight ? 'Тёмная тема' : 'Светлая тема'}</span>
            </button>

            <div className="cyber-soft flex-1 rounded-md px-3 py-2 text-center font-mono text-xs font-semibold text-[var(--text-primary)]">
              🔥 {streakDays} дн. · {xp} XP
            </div>

            <Link
              to={user ? '/dashboard' : '/auth'}
              onClick={() => setMenuOpen(false)}
              className="btn-primary inline-flex w-full items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold"
            >
              {user ? <UserCheck className="h-3.5 w-3.5" /> : <LogIn className="h-3.5 w-3.5" />}
              <span>{user ? `Кабинет (${user.fullName.split(' ')[0]})` : 'Войти в кабинет'}</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
