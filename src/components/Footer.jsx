import { Link } from 'react-router-dom';
import { Mail, MapPin, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="theme-transition mt-auto border-t border-[var(--border-subtle)] bg-[var(--bg-card)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[var(--accent)]" />
              <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                Cyber Security Hub
              </span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Портал направления «Кибербезопасность» и открытая браузерная лаборатория Cyber Lab.
            </p>
          </div>

          <div>
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Обучение
            </h4>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[var(--text-primary)]">
              <li>
                <Link to="/about" className="hover:text-[var(--accent)] transition-colors">
                  О направлении и FAQ
                </Link>
              </li>
              <li>
                <Link to="/curriculum" className="hover:text-[var(--accent)] transition-colors">
                  Программа (Уровни 1–3)
                </Link>
              </li>
              <li>
                <Link to="/teachers" className="hover:text-[var(--accent)] transition-colors">
                  Менторы и эксперты
                </Link>
              </li>
              <li>
                <Link to="/career" className="hover:text-[var(--accent)] transition-colors">
                  Карьера и стажировки
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Практика и Кабинет
            </h4>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[var(--text-primary)]">
              <li>
                <Link to="/cyber-lab" className="hover:text-[var(--accent)] transition-colors">
                  Cyber Lab (5 инструментов)
                </Link>
              </li>
              <li>
                <Link to="/projects" className="hover:text-[var(--accent)] transition-colors">
                  Проекты и CTF-арена
                </Link>
              </li>
              <li>
                <Link to="/news" className="hover:text-[var(--accent)] transition-colors">
                  Новости и события
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-[var(--accent)] transition-colors">
                  Личный кабинет
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Обратная связь
            </h4>
            <div className="cyber-soft mt-2.5 space-y-2 rounded-lg p-3 text-xs text-[var(--text-secondary)]">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                <span>г. Бишкек · Онлайн-лаборатория</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[var(--accent-indigo)]" />
                <a
                  href="mailto:security@cyberlab.org"
                  className="font-mono text-[11px] text-[var(--text-primary)] hover:text-[var(--accent)]"
                >
                  security@cyberlab.org
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-[var(--border-subtle)] pt-4 font-mono text-[11px] text-[var(--text-secondary)] sm:flex-row sm:items-center">
          <span>© 2026 CyberSec Hub &amp; Lab · Направление «Кибербезопасность»</span>
          <span>BISHKEK // LIGHT &amp; DARK SWISS TECH</span>
        </div>
      </div>
    </footer>
  );
}
