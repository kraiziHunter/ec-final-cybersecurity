import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShieldCheck, Terminal, X } from 'lucide-react';

const NAV_LINKS = [
  { to: '/', label: 'Главная' },
  { to: '/cyber-lab', label: 'Cyber Lab' },
  { to: '/about', label: 'О направлении' },
  { to: '/curriculum', label: 'Учебный план' },
  { to: '/teachers', label: 'Преподаватели' },
  { to: '/career', label: 'Карьера' },
  { to: '/projects', label: 'Проекты и CTF' },
  { to: '/news', label: 'Новости' },
  { to: '/contacts', label: 'Контакты' },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0F17]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex shrink-0 items-center gap-2.5 text-[#F3F4F6]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div className="leading-tight">
            <div className="font-display text-sm font-bold tracking-tight">
              E|C <span className="text-[#10B981]">Cyber Security</span>
            </div>
            <div className="font-mono text-[10px] text-[#9CA3AF]">Engineering College</div>
          </div>
        </Link>

        {/* Десктопная навигация */}
        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Основная навигация">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#10B981]/15 text-[#10B981]'
                    : 'text-[#9CA3AF] hover:bg-white/5 hover:text-[#F3F4F6]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/cyber-lab"
            className="hidden items-center gap-1.5 rounded-md border border-[#06B6D4]/40 bg-[#06B6D4]/10 px-3 py-1.5 font-mono text-xs font-medium text-[#06B6D4] hover:bg-[#06B6D4]/20 transition-colors sm:inline-flex"
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>Lab</span>
          </Link>

          <Link
            to="/contacts"
            className="hidden rounded-md bg-[#10B981] px-3 py-1.5 text-xs font-semibold text-[#0B0F17] hover:bg-[#059669] transition-colors sm:inline-flex"
          >
            Поступить
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={menuOpen}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-[#111827] text-[#F3F4F6] xl:hidden cursor-pointer"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Мобильное / планшетное меню */}
      {menuOpen && (
        <div className="border-t border-white/10 bg-[#111827] px-4 py-3 xl:hidden">
          <nav className="grid gap-1 sm:grid-cols-2" aria-label="Мобильное меню">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 text-sm font-medium ${
                    isActive
                      ? 'bg-[#10B981]/15 text-[#10B981]'
                      : 'text-[#9CA3AF] hover:bg-white/5 hover:text-[#F3F4F6]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-3 flex gap-2 border-t border-white/10 pt-3 sm:hidden">
            <Link
              to="/cyber-lab"
              onClick={() => setMenuOpen(false)}
              className="flex-1 rounded-md border border-[#06B6D4]/40 bg-[#06B6D4]/10 py-2 text-center font-mono text-xs font-semibold text-[#06B6D4]"
            >
              Cyber Lab
            </Link>
            <Link
              to="/contacts"
              onClick={() => setMenuOpen(false)}
              className="flex-1 rounded-md bg-[#10B981] py-2 text-center text-xs font-semibold text-[#0B0F17]"
            >
              Поступить
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
