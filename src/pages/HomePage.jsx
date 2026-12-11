import { Link } from 'react-router-dom';
import { ArrowRight, Award, Briefcase, Cpu, Lock, ShieldCheck, Terminal } from 'lucide-react';
import FaqAccordion from '../components/FaqAccordion';
import NetworkHeroVisual from '../components/NetworkHeroVisual';
import NewsCard from '../components/NewsCard';
import ProjectCard from '../components/ProjectCard';
import { NEWS_ITEMS } from '../data/news';
import { STUDENT_PROJECTS } from '../data/projects';

const WHY_CARDS = [
  {
    icon: Terminal,
    title: '65% практики на полигоне',
    desc: 'Вместо сухой теории студенты настраивают сети, анализируют трафик и защищают реальные стенды.',
  },
  {
    icon: Cpu,
    title: 'Современный стек и Linux',
    desc: 'Python, Linux, Docker, Wireshark, криптография и поиск уязвимостей веб-сервисов по стандарту OWASP.',
  },
  {
    icon: Award,
    title: 'Сборная по CTF и олимпиадам',
    desc: 'Еженедельный клуб спортивной кибербезопасности: выезды на турниры и реальные кейсы в портфолио.',
  },
  {
    icon: Briefcase,
    title: 'Стажировки с 3 курса',
    desc: 'Практика в SOC-центрах и IT-компаниях партнёров с перспективой трудоустройства после выпуска.',
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="border-b border-[#E2E6EC] bg-[#FFFFFF]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="space-y-6 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#CCFBF1] px-3 py-1 text-xs font-semibold text-[#0F766E]">
              <ShieldCheck className="h-4 w-4" />
              Направление подготовки · Инженерный колледж
            </span>

            <h1 className="font-display text-3xl font-extrabold leading-tight text-[#111827] sm:text-4xl lg:text-[44px]">
              Кибербезопасность: защита сетей, систем и данных
            </h1>

            <p className="text-base leading-relaxed text-[#4B5563]">
              Готовим специалистов, которые умеют находить уязвимости до злоумышленников,
              выстраивать надёжную сетевую инфраструктуру и защищать современные веб-приложения.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/contacts"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0D625B] transition-colors"
              >
                <span>Поступить</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/security-hub"
                className="inline-flex items-center gap-2 rounded-lg border border-[#E2E6EC] bg-[#F6F7F9] px-5 py-3 text-sm font-semibold text-[#1E3A5F] hover:bg-[#EDF1F5] transition-colors"
              >
                <Lock className="h-4 w-4 text-[#0F766E]" />
                <span>Проверить пароль / квиз</span>
              </Link>
            </div>

            {/* Ключевые цифры */}
            <div className="grid grid-cols-3 gap-4 border-t border-[#E2E6EC] pt-6">
              <div>
                <div className="font-display text-2xl font-bold text-[#1E3A5F]">3 года</div>
                <div className="text-xs text-[#4B5563]">интенсивной подготовки</div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#0F766E]">65%+</div>
                <div className="text-xs text-[#4B5563]">лабораторной практики</div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#1E3A5F]">1 место</div>
                <div className="text-xs text-[#4B5563]">на Cyber Cup 2026</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <NetworkHeroVisual />
          </div>
        </div>
      </section>

      {/* Почему стоит учиться здесь */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold text-[#111827] sm:text-3xl">
            Почему стоит учиться у нас
          </h2>
          <p className="mt-2 text-sm text-[#4B5563] sm:text-base">
            Программа строится вокруг реальных задач инженеров по информационной безопасности.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="card-elevated rounded-xl p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#CCFBF1] text-[#0F766E]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-[#111827]">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">{card.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Превью проектов студентов */}
      <section className="border-y border-[#E2E6EC] bg-[#FFFFFF] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#111827] sm:text-3xl">
                Проекты наших студентов
              </h2>
              <p className="mt-1 text-sm text-[#4B5563]">
                Реальные инструменты, разработанные на лабораторных и в рамках CTF-клуба.
              </p>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] hover:underline"
            >
              <span>Все проекты и CTF</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {STUDENT_PROJECTS.slice(0, 3).map((proj) => (
              <ProjectCard key={proj.id} project={proj} />
            ))}
          </div>
        </div>
      </section>

      {/* Последние новости */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#111827] sm:text-3xl">
              Новости и события направления
            </h2>
            <p className="mt-1 text-sm text-[#4B5563]">
              Победы на олимпиадах, открытые лекции и новости лабораторий.
            </p>
          </div>
          <Link
            to="/news"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] hover:underline"
          >
            <span>Все новости</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {NEWS_ITEMS.slice(0, 3).map((item) => (
            <NewsCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* Частые вопросы (FAQ) */}
      <section className="border-t border-[#E2E6EC] bg-[#FFFFFF] py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="font-display text-2xl font-bold text-[#111827] sm:text-3xl">
              Частые вопросы абитуриентов и родителей
            </h2>
            <p className="mt-2 text-sm text-[#4B5563]">
              Нажмите на вопрос, чтобы открыть подробный ответ.
            </p>
          </div>

          <div className="mt-8">
            <FaqAccordion />
          </div>
        </div>
      </section>
    </div>
  );
}
