import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-[#E2E6EC] bg-[#FFFFFF]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 text-[#1E3A5F]">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#CCFBF1] text-[#0F766E]">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <span className="font-display text-base font-bold text-[#111827]">
                Кибербезопасность
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">
              Официальный портал направления «Кибербезопасность» Инженерного колледжа: учебный
              план, проекты студентов, CTF-достижения и лаборатория цифровой гигиены.
            </p>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold text-[#1E3A5F]">Абитуриентам</h4>
            <ul className="mt-3 space-y-2 text-sm text-[#4B5563]">
              <li>
                <Link to="/about" className="hover:text-[#0F766E] transition-colors">
                  О направлении и учебный план
                </Link>
              </li>
              <li>
                <Link to="/teachers" className="hover:text-[#0F766E] transition-colors">
                  Преподаватели
                </Link>
              </li>
              <li>
                <Link to="/career" className="hover:text-[#0F766E] transition-colors">
                  Карьера и партнёры
                </Link>
              </li>
              <li>
                <Link to="/contacts" className="hover:text-[#0F766E] transition-colors">
                  Поступить / Задать вопрос
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold text-[#1E3A5F]">Практика и жизнь</h4>
            <ul className="mt-3 space-y-2 text-sm text-[#4B5563]">
              <li>
                <Link to="/projects" className="hover:text-[#0F766E] transition-colors">
                  Проекты студентов и CTF
                </Link>
              </li>
              <li>
                <Link to="/security-hub" className="hover:text-[#0F766E] transition-colors">
                  Безопасность для всех + Квиз
                </Link>
              </li>
              <li>
                <Link to="/news" className="hover:text-[#0F766E] transition-colors">
                  Новости и события
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold text-[#1E3A5F]">Приёмная комиссия</h4>
            {/* TODO: заменить на реальные данные колледжа */}
            <div className="mt-3 space-y-1.5 rounded-lg border border-[#E2E6EC] bg-[#EDF1F5] p-3.5 text-xs text-[#4B5563]">
              <div className="font-semibold text-[#111827]">г. Бишкек, ул. Примерная, 12</div>
              <div>Пн–Пт: 09:00 – 17:30</div>
              <div className="font-mono text-[#0F766E]">+996 (312) 00-00-00</div>
              <div className="font-mono">cyber@eng-college.edu.kg</div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-[#E2E6EC] pt-5 text-xs text-[#4B5563] sm:flex-row sm:items-center">
          <span>© 2026 Инженерный колледж · Направление «Кибербезопасность»</span>
          <span>Разработано студентами курса Web &amp; Internet Technologies</span>
        </div>
      </div>
    </footer>
  );
}
