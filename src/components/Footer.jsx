import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="theme-transition relative z-10 mt-auto border-t border-[var(--border-color)] bg-[var(--bg-primary)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-3 lg:gap-8">
          <div className="col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 text-[var(--text-primary)]">
              <ShieldCheck className="h-4 w-4" />
              <span className="font-display text-sm font-bold">Cyber Security Hub</span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Портал направления «Кибербезопасность» и открытая браузерная лаборатория Cyber Lab.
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
                  Программа (Уровни 1–3)
                </Link>
              </li>
              <li>
                <Link to="/career" className="hover:text-[var(--text-primary)] transition-colors">
                  Карьера и стажировки
                </Link>
              </li>
            </ul>
          </div>

          <div className="text-right lg:text-left">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Практика и Кабинет
            </h4>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[var(--text-secondary)]">
              <li>
                <Link to="/cyber-lab" className="hover:text-[var(--text-primary)] transition-colors">
                  Cyber Lab (5 инструментов)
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
                <Link to="/learn" className="hover:text-[var(--text-primary)] transition-colors">
                  Учебные модули и конспекты
                </Link>
              </li>
              <li>
                <Link to="/cheatsheets" className="hover:text-[var(--text-primary)] transition-colors">
                  Шпаргалки и справочник
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-[var(--border-color)] pt-4 font-mono text-[10px] text-[var(--text-muted)] sm:text-[11px]">
          <span>© 2026 CyberSec Hub &amp; Lab</span>
          <span className="text-right">MONOCHROME EDITION</span>
        </div>
      </div>
    </footer>
  );
}
