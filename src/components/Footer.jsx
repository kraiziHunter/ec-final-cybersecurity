import { Link } from 'react-router-dom';
import { Mail, MapPin, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-[#0B0F17]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#10B981]" />
              <span className="font-display text-sm font-bold text-[#F3F4F6]">
                E|C Cyber Security
              </span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[#9CA3AF]">
              Официальный портал направления «Кибербезопасность» E|C Engineering College и
              открытая учебная лаборатория Cyber Lab.
            </p>
          </div>

          <div>
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
              Обучение
            </h4>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#F3F4F6]">
              <li>
                <Link to="/about" className="hover:text-[#10B981] transition-colors">
                  О направлении и FAQ
                </Link>
              </li>
              <li>
                <Link to="/curriculum" className="hover:text-[#10B981] transition-colors">
                  Учебный план (1–3 курс)
                </Link>
              </li>
              <li>
                <Link to="/teachers" className="hover:text-[#10B981] transition-colors">
                  Преподаватели
                </Link>
              </li>
              <li>
                <Link to="/career" className="hover:text-[#10B981] transition-colors">
                  Карьера и стажировки
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
              Практика и Lab
            </h4>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#F3F4F6]">
              <li>
                <Link to="/cyber-lab" className="hover:text-[#10B981] transition-colors">
                  Cyber Lab (5 инструментов)
                </Link>
              </li>
              <li>
                <Link to="/projects" className="hover:text-[#10B981] transition-colors">
                  Проекты студентов и CTF
                </Link>
              </li>
              <li>
                <Link to="/news" className="hover:text-[#10B981] transition-colors">
                  Новости и события
                </Link>
              </li>
              <li>
                <Link to="/contacts" className="hover:text-[#10B981] transition-colors">
                  Поступить / Контакты
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
              Приёмная комиссия
            </h4>
            <div className="mt-2.5 space-y-2 rounded-lg border border-white/10 bg-[#111827] p-3 text-xs text-[#9CA3AF]">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                <span>г. Бишкек, ул. Сухэ-Батора, 23</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#06B6D4]" />
                <a
                  href="mailto:ITDepartment@college.edu.kg"
                  className="font-mono text-[11px] text-[#F3F4F6] hover:text-[#10B981]"
                >
                  ITDepartment@college.edu.kg
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-white/10 pt-4 font-mono text-[11px] text-[#9CA3AF] sm:flex-row sm:items-center">
          <span>© 2026 E|C Engineering College · Направление «Кибербезопасность»</span>
          <span>BISHKEK // TACTICAL CYBER PORTAL</span>
        </div>
      </div>
    </footer>
  );
}
