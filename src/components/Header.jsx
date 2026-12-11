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
      className="theme-transition sticky top-0 z-40 border-b border-[var(--border-color)] backdrop-blur-md"
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex shrink-0 items-center gap-2.5 text-[var(--text-primary)]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)]">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div className="leading-tight">
            <div className="font-display text-sm font-bold tracking-tight text-[var(--text-primary)]">
              Cyber Security
            </div>
            <div className="font-mono text-[10px] text-[var(--text-muted)]">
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
                  ? { backgroundColor: 'var(--accent-bg)', color: 'var(--accent-text)' }
                  : undefined
              }
              className="rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={themeAriaLabel}
            title={themeAriaLabel}
            className="btn-secondary flex h-9 w-9 items-center justify-center rounded-md cursor-pointer"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          {user ? (
            <Link
              to="/dashboard"
              className="btn-primary hidden items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-xs font-semibold sm:inline-flex"
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span className="max-w-[120px] truncate">{user.fullName.split(' ')[0]}</span>
            </Link>
          ) : (
            <Link
              to="/auth"
              className="btn-primary hidden rounded-md px-3 py-1.5 text-xs font-semibold sm:inline-flex"
            >
              Войти в кабинет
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
        </div>
      </div>

      {/* Мобильное меню */}
      {menuOpen && (
        <div className="theme-transition border-t border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 xl:hidden">
          <nav className="grid gap-1 sm:grid-cols-2" aria-label="Мобильное меню">
            {NAV_LINKS.map((item) => (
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

          <div className="mt-3 flex items-center gap-2 border-t border-[var(--border-color)] pt-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={themeAriaLabel}
              className="btn-secondary inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium cursor-pointer"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              <span>{theme === 'light' ? 'Тёмная тема' : 'Светлая тема'}</span>
            </button>

            <Link
              to={user ? '/dashboard' : '/auth'}
              onClick={() => setMenuOpen(false)}
              className="btn-primary flex-1 rounded-md py-2 text-center text-xs font-semibold"
            >
              {user ? 'Личный кабинет' : 'Войти в кабинет'}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
