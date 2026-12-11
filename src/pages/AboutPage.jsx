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
        <span
          style={{
            backgroundColor: 'var(--accent-soft)',
            color: 'var(--accent)',
            borderColor: 'var(--accent)',
          }}
          className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold"
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          О НАПРАВЛЕНИИ
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
          Как устроен трек обучения «Кибербезопасность»
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          Программа Cyber Security Hub сочетает фундаментальную инженерную базу, практику в
          лабораториях и участие в соревнованиях CTF.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="cyber-card rounded-xl p-6 lg:col-span-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Хард-скиллы выпускника
          </h2>
          <div className="space-y-2.5">
            {HARD_SKILLS.map((skill) => (
              <div key={skill} className="flex items-start gap-2.5 text-sm text-[var(--text-primary)]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-ok)]" />
                <span>{skill}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="cyber-card flex flex-col justify-between rounded-xl p-6 lg:col-span-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Формат и траектория обучения
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              На 1 уровне участники осваивают операционные системы, сети и Python с нуля. На 2
              уровне переходят к криптографии, защите серверов и веб-приложений. На 3 уровне
              практикуются в задачах SOC, тестировании на проникновение и командных проектах.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/curriculum"
              className="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
            >
              Смотреть программу
            </Link>
            <Link
              to="/contacts"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-soft)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              Задать вопрос команде
            </Link>
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
          Частые вопросы (FAQ)
        </h2>
        <FaqAccordion items={faqItems} />
      </section>
    </div>
  );
}
