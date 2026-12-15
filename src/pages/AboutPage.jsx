import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import FaqAccordion from '../components/FaqAccordion';
import { COLLEGE_CONFIG } from '../data/collegeConfig';
import { getFaq } from '../services/contentService';

const HARD_SKILLS = [
  'Сети и протоколы (TCP/IP, OSI), анализ трафика в Wireshark',
  'Администрирование Linux (Ubuntu / Kali Linux) и Bash-скриптинг',
  'Сетевая безопасность: настройка Firewall и VPN-туннелей',
  'Безопасность веб-приложений (OWASP Top 10, XSS / SQLi) и криптография',
  'Этичный хакинг (Pentesting), SOC и мониторинг безопасности (SIEM)',
  'Реагирование на инциденты (Incident Response) и цифровая форензика',
];

export default function AboutPage() {
  const [faqItems, setFaqItems] = useState([]);

  useEffect(() => {
    getFaq().then(setFaqItems);
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      <div className="max-w-3xl">
        <span className="cyber-soft inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
          <ShieldCheck className="h-3.5 w-3.5" />
          О НАПРАВЛЕНИИ · {COLLEGE_CONFIG.institution}
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
          {COLLEGE_CONFIG.department}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          {COLLEGE_CONFIG.institutionRu} ({COLLEGE_CONFIG.legalName}, генеральный директор —{' '}
          {COLLEGE_CONFIG.directorGeneral}). {COLLEGE_CONFIG.highlights}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="cyber-card space-y-4 p-6 lg:col-span-6">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Ключевые компетенции выпускника
          </h2>
          <div className="space-y-2.5">
            {HARD_SKILLS.map((skill) => (
              <div key={skill} className="flex items-start gap-2.5 text-sm text-[var(--text-primary)]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span>{skill}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="cyber-card flex flex-col justify-between space-y-4 p-6 lg:col-span-6">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              4-семестровая траектория обучения
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              В 1-м семестре студенты осваивают сети TCP/IP, Linux и основы криптографии. Во 2-м
              семестре защищают системы и выполняют проект по аудиту корпоративной сети. В 3-м
              переходят к пентесту, SOC/SIEM, Incident Response и цифровой форензике. 4-й семестр
              посвящён стажировке у партнёров, сертификации и финальной защите на Demo Day.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/curriculum" className="btn-primary rounded px-4 py-2 text-xs font-semibold">
              Учебный план (4 семестра)
            </Link>
            <Link to="/teachers" className="btn-secondary rounded px-4 py-2 text-xs font-semibold">
              Преподаватели
            </Link>
            <Link to="/contacts" className="btn-secondary rounded px-4 py-2 text-xs font-semibold">
              Поступить
            </Link>
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
          Частые вопросы абитуриентов и родителей (FAQ)
        </h2>
        <FaqAccordion items={faqItems} />
      </section>
    </div>
  );
}
