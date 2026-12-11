import { Link } from 'react-router-dom';
import { ArrowRight, Building2, TrendingUp } from 'lucide-react';

// TODO: заменить на реальные данные колледжа
const CAREER_ROLES = [
  {
    title: 'Junior SOC Analyst',
    level: 'Высокий спрос',
    salary: 'от 45 000 – 80 000 сом',
    desc: 'Мониторинг событий безопасности в SIEM, первичный разбор алертов и реагирование на инциденты.',
  },
  {
    title: 'Junior Pentester (Этичный хакер)',
    level: 'Высокий спрос',
    salary: 'от 55 000 – 100 000 сом',
    desc: 'Тестирование веб-приложений и корпоративных сетей на проникновение, подготовка отчётов по рискам.',
  },
  {
    title: 'Инженер сетевой безопасности',
    level: 'Стабильный спрос',
    salary: 'от 50 000 – 90 000 сом',
    desc: 'Настройка межсетевых экранов, VPN-туннелей, сегментации VLAN и защиты корпоративного периметра.',
  },
  {
    title: 'DevSecOps / Аудитор ИБ',
    level: 'Быстрый рост',
    salary: 'от 60 000 – 110 000 сом',
    desc: 'Внедрение автоматических проверок безопасности в разработку, контроль прав доступа и стандартов защиты.',
  },
];

// TODO: заменить на реальные компании-партнёры колледжа
const PARTNERS = [
  { name: 'FinTech Security Lab', field: 'Банковская безопасность и SOC' },
  { name: 'KG Telecom CyberShield', field: 'Защита каналов связи и DDoS' },
  { name: 'CloudNode Systems', field: 'Облачная инфраструктура и DevSecOps' },
  { name: 'AuditPro Bishkek', field: 'Аудит веб-приложений и пентест' },
];

export default function CareerPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6">
      <div className="max-w-3xl">
        <span className="rounded-full bg-[#CCFBF1] px-3 py-1 text-xs font-semibold text-[#0F766E]">
          Карьерная траектория
        </span>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-[#111827] sm:text-4xl">
          Кем работают выпускники и компании-партнёры
        </h1>
        <p className="mt-2 text-base text-[#4B5563]">
          На 3 курсе студенты проходят производственную стажировку, а лучшие выпускники получают
          офферы от IT- и финансовых компаний уже на защите диплома.
        </p>
      </div>

      {/* Профессии */}
      <section className="grid gap-6 md:grid-cols-2">
        {CAREER_ROLES.map((role) => (
          <div key={role.title} className="card-elevated rounded-xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-xs font-semibold text-[#0F766E]">
                <TrendingUp className="h-3.5 w-3.5" />
                {role.level}
              </span>
              <span className="font-mono text-xs font-semibold text-[#1E3A5F]">{role.salary}</span>
            </div>
            <h2 className="mt-3 font-display text-xl font-bold text-[#111827]">{role.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">{role.desc}</p>
          </div>
        ))}
      </section>

      {/* Партнёры и стажировки */}
      <section className="rounded-2xl border border-[#E2E6EC] bg-[#FFFFFF] p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold text-[#111827]">
          Компании-партнёры и стажировки
        </h2>
        <p className="mt-1 text-sm text-[#4B5563]">
          Места прохождения практики и участия в совместных технических митапах.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PARTNERS.map((partner) => (
            <div
              key={partner.name}
              className="rounded-xl border border-[#E2E6EC] bg-[#F6F7F9] p-4"
            >
              <Building2 className="h-5 w-5 text-[#1E3A5F]" />
              <div className="mt-3 font-display text-base font-bold text-[#111827]">
                {partner.name}
              </div>
              <div className="mt-1 text-xs text-[#4B5563]">{partner.field}</div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E6EC] pt-5">
          <p className="text-sm text-[#4B5563]">
            Хотите узнать проходные условия и стажировки подробнее?
          </p>
          <Link
            to="/contacts"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0D625B]"
          >
            <span>Связаться с приёмной комиссией</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
