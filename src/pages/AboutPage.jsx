import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import FaqAccordion from '../components/FaqAccordion';
import { getFaq } from '../services/contentService';

const HARD_SKILLS = [
  'Администрирование и защита серверов Linux (Ubuntu / Kali)',
  'Анализ сетевого трафика в Wireshark, настройка Firewall и VPN',
  'Поиск и устранение уязвимостей веб-приложений (OWASP Top 10)',
  'Прикладная криптография, работа с хэшами, TLS и JWT',
  'Мониторинг и первичный разбор инцидентов безопасности (SOC L1)',
  'Автоматизация проверок и парсинг логов на Python и Bash',
];

export default function AboutPage() {
  const [faqItems, setFaqItems] = useState([]);

  useEffect(() => {
    getFaq().then(setFaqItems);
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-md border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-1 font-mono text-[11px] text-[#10B981]">
          <ShieldCheck className="h-3.5 w-3.5" />
          О НАПРАВЛЕНИИ
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[#F3F4F6] sm:text-3xl">
          Как устроено обучение на направлении «Кибербезопасность»
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">
          Программа E|C Engineering College сочетает фундаментальную инженерную базу, практику в
          лабораториях и участие в студенческих соревнованиях CTF.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="cyber-card rounded-xl p-6 lg:col-span-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#F3F4F6]">
            Хард-скиллы выпускника
          </h2>
          <div className="space-y-2.5">
            {HARD_SKILLS.map((skill) => (
              <div key={skill} className="flex items-start gap-2.5 text-sm text-[#F3F4F6]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                <span>{skill}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="cyber-card rounded-xl p-6 lg:col-span-6 flex flex-col justify-between space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#F3F4F6]">
              Формат и траектория обучения
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">
              На 1 курсе студенты осваивают операционные системы, сети и Python с нуля. На 2 курсе
              переходят к криптографии, защите серверов и веб-приложений. На 3 курсе практикуются в
              задачах SOC, тестировании на проникновение и проходят стажировку в компаниях Бишкека.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/curriculum"
              className="rounded-lg bg-[#10B981] px-4 py-2 text-xs font-semibold text-[#0B0F17] hover:bg-[#059669]"
            >
              Смотреть учебный план
            </Link>
            <Link
              to="/contacts"
              className="rounded-lg border border-white/10 bg-[#0B0F17] px-4 py-2 text-xs font-semibold text-[#F3F4F6] hover:border-[#06B6D4]"
            >
              Задать вопрос приёмной комиссии
            </Link>
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[#F3F4F6]">
          Частые вопросы абитуриентов и родителей (FAQ)
        </h2>
        <FaqAccordion items={faqItems} />
      </section>
    </div>
  );
}
