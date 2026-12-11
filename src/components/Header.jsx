import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShieldCheck, X } from 'lucide-react';

const NAV_LINKS = [
  { to: '/', label: 'Главная' },
  { to: '/about', label: 'О направлении' },
  { to: '/teachers', label: 'Преподаватели' },
  { to: '/career', label: 'Карьера' },
  { to: '/projects', label: 'Проекты и CTF' },
  { to: '/security-hub', label: 'Безопасность' },
  { to: '/news', label: 'Новости' },
  { to: '/contacts', label: 'Контакты' },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E6EC] bg-[#FFFFFF]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Логотип */}
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-2.5 text-[#1E3A5F]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#CCFBF1] text-[#0F766E]">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <div className="font-display text-sm font-bold text-[#111827] sm:text-base">
              Кибербезопасность
            </div>
            <div className="text-[11px] font-medium text-[#4B5563]">
              Инженерный колледж
            </div>
          </div>
        </Link>

        {/* Десктопное меню */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Основная навигация">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#CCFBF1]/70 text-[#0F766E]'
                    : 'text-[#4B5563] hover:bg-[#EDF1F5] hover:text-[#111827]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* CTA + бургер-кнопка */}
        <div className="flex items-center gap-2">
          <Link
            to="/contacts"
            className="hidden rounded-lg bg-[#0F766E] px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-[#0D625B] transition-colors sm:inline-flex"
          >
            Поступить
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Открыть меню"
            aria-expanded={menuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E6EC] bg-[#FFFFFF] text-[#111827] lg:hidden cursor-pointer"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Мобильное меню (375px+) */}
      {menuOpen && (
        <div className="border-t border-[#E2E6EC] bg-[#FFFFFF] px-4 py-3 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Мобильная навигация">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-[#CCFBF1]/70 text-[#0F766E]'
                      : 'text-[#4B5563] hover:bg-[#EDF1F5] hover:text-[#111827]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-3 border-t border-[#E2E6EC] pt-3">
            <Link
              to="/contacts"
              onClick={() => setMenuOpen(false)}
              className="flex w-full items-center justify-center rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white"
            >
              Поступить на направление
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
