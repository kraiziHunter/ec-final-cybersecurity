import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import { COLLEGE_CONFIG } from '../data/collegeConfig';

export default function Footer() {
  return (
    <footer className="theme-transition relative z-10 mt-auto border-t border-[var(--border-color)] bg-[var(--bg-primary)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-3 lg:gap-8">
          <div className="col-span-2 lg:col-span-1 space-y-2.5">
            <div className="flex items-center gap-2 text-[var(--text-primary)]">
              <BrandLogo className="h-6 w-6 shrink-0" />
              <span className="font-display text-sm font-bold">{COLLEGE_CONFIG.institution}</span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {COLLEGE_CONFIG.department}. {COLLEGE_CONFIG.shortAddress} · {COLLEGE_CONFIG.phone} ·{' '}
              {COLLEGE_CONFIG.primaryEmail}
            </p>
          </div>

          <div>
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Обучение
            </h4>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[var(--text-secondary)]">
              <li>
                <Link to="/about" className="hover:text-[var(--text-primary)] transition-colors">
                  О направлении и FAQ
                </Link>
              </li>
              <li>
                <Link to="/curriculum" className="hover:text-[var(--text-primary)] transition-colors">
                  Учебный план (6 семестров)
                </Link>
              </li>
              <li>
                <Link to="/teachers" className="hover:text-[var(--text-primary)] transition-colors">
                  Преподаватели
                </Link>
              </li>
              <li>
                <Link to="/career" className="hover:text-[var(--text-primary)] transition-colors">
                  Карьера и партнёры
                </Link>
              </li>
            </ul>
          </div>

          <div className="text-right lg:text-left">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Практика и Поступление
            </h4>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[var(--text-secondary)]">
              <li>
                <Link to="/cyber-lab" className="hover:text-[var(--text-primary)] transition-colors">
                  Cyber Lab (инструменты)
                </Link>
              </li>
              <li>
                <Link to="/projects" className="hover:text-[var(--text-primary)] transition-colors">
                  Проекты и CTF-арена
                </Link>
              </li>
              <li>
                <Link to="/news" className="hover:text-[var(--text-primary)] transition-colors">
                  Новости и события
                </Link>
              </li>
              <li>
                <Link to="/contacts" className="hover:text-[var(--text-primary)] transition-colors">
                  Контакты и заявка
                </Link>
              </li>
              <li>
                <Link to="/admin" className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">
                  Для преподавателей / Админ
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-[var(--border-color)] pt-4 font-mono text-[10px] text-[var(--text-muted)] sm:text-[11px]">
          <span>
            © 2026 {COLLEGE_CONFIG.institution} · {COLLEGE_CONFIG.departmentShort}
          </span>
          <span className="text-right">{COLLEGE_CONFIG.schedule}</span>
        </div>
      </div>
    </footer>
  );
}
