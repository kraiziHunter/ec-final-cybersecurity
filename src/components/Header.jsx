import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Moon, ShieldCheck, Sun, UserCheck, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const NAV_LINKS = [
  { to: '/', label: 'Главная' },
  { to: '/cyber-lab', label: 'Cyber Lab' },
  { to: '/about', label: 'О направлении' },
  { to: '/curriculum', label: 'Программа' },
  { to: '/teachers', label: 'Менторы' },
  { to: '/career', label: 'Карьера' },
  { to: '/projects', label: 'Проекты и CTF' },
  { to: '/news', label: 'Новости' },
  { to: '/contacts', label: 'Контакты' },
];

export default function Header({ user }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const themeAriaLabel =
    theme === 'light' ? 'Переключить на тёмную тему' : 'Переключить на светлую тему';

  return (
    <header
      style={{ backgroundColor: 'var(--bg-header)' }}
      className="theme-transition sticky top-0 z-40 border-b border-[var(--border-subtle)] backdrop-blur-md"
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex shrink-0 items-center gap-2.5 text-[var(--text-primary)]"
        >
          <span
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            className="flex h-8 w-8 items-center justify-center rounded-md"
          >
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div className="leading-tight">
            <div className="font-display text-sm font-bold tracking-tight text-[var(--accent)]">
              Cyber Security
            </div>
            <div className="font-mono text-[10px] text-[var(--text-secondary)]">
              Hub &amp; Defense Lab
            </div>
          </div>
        </Link>

        {/* Десктопная навигация */}
        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Основная навигация">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              style={({ isActive }) =>
                isActive
                  ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }
                  : undefined
              }
              className="rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-soft)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/* Переключатель Light / Dark Mode */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={themeAriaLabel}
            title={themeAriaLabel}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          {/* Кнопка входа / профиль */}
          {user ? (
            <Link
              to="/dashboard"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
                borderColor: 'var(--accent)',
              }}
              className="hidden items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-xs font-semibold sm:inline-flex"
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span className="max-w-[120px] truncate">{user.fullName.split(' ')[0]}</span>
            </Link>
          ) : (
            <Link
              to="/auth"
              className="hidden rounded-md bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] transition-colors sm:inline-flex"
            >
              Войти в кабинет
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={menuOpen}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] xl:hidden cursor-pointer"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Мобильное / планшетное меню */}
      {menuOpen && (
        <div className="theme-transition border-t border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-3 xl:hidden">
          <nav className="grid gap-1 sm:grid-cols-2" aria-label="Мобильное меню">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMenuOpen(false)}
                style={({ isActive }) =>
                  isActive
                    ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }
                    : undefined
                }
                className="rounded-md px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-soft)] hover:text-[var(--text-primary)]"
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-3 flex items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={themeAriaLabel}
              className="inline-flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-soft)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] cursor-pointer"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              <span>{theme === 'light' ? 'Тёмная тема' : 'Светлая тема'}</span>
            </button>

            <Link
              to={user ? '/dashboard' : '/auth'}
              onClick={() => setMenuOpen(false)}
              className="flex-1 rounded-md bg-[var(--accent)] py-2 text-center text-xs font-semibold text-[var(--accent-contrast)]"
            >
              {user ? 'Личный кабинет' : 'Войти в кабинет'}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
