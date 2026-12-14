import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Flag,
  Flame,
  ShieldCheck,
  Terminal,
  Wrench,
} from 'lucide-react';
import DailyChallenge from '../components/DailyChallenge';
import LiveCveFeed from '../components/LiveCveFeed';
import { LEARNING_MODULES } from '../data/learningModules';
import { getNews } from '../services/contentService';

const ONBOARDING_STEPS = [
  {
    step: '01',
    title: 'Учись по модулям',
    desc: 'Конспекты по Linux, сетям и защите веба + мини-тесты после каждой темы.',
    to: '/learn',
    cta: 'Открыть модули',
    icon: BookOpen,
  },
  {
    step: '02',
    title: 'Практикуйся в Cyber Lab',
    desc: 'Проверка паролей, тренажёр фишинга, анализ ссылок и лента уязвимостей в браузере.',
    to: '/cyber-lab',
    cta: 'Запустить Lab',
    icon: ShieldCheck,
  },
  {
    step: '03',
    title: 'Держи под рукой шпаргалки',
    desc: 'Команды терминала в 1 клик, таблица портов с уязвимостями и словарь терминов.',
    to: '/cheatsheets',
    cta: 'Открыть шпаргалки',
    icon: Wrench,
  },
  {
    step: '04',
    title: 'Смотри проекты и CTF',
    desc: 'Работы студентов, CTF-арена с флагами, учебная программа и карьерные треки.',
    to: '/projects',
    cta: 'Перейти к проектам',
    icon: Flag,
  },
];

const KEY_FACTS = [
  { label: 'Формат', value: '80% практики и лабораторных' },
  { label: 'Срок трека', value: '3 уровня · 5 базовых модулей' },
  { label: 'Инструменты', value: 'Kali Linux · Wireshark · Python · OWASP Top 10 · Nmap' },
];

export default function HomePage({ progress }) {
  const [latestNews, setLatestNews] = useState([]);

  useEffect(() => {
    getNews().then((items) => setLatestNews(items.slice(0, 4)));
  }, []);

  const streakDays = progress?.streakDays || 0;
  const xp = progress?.xp || 0;
  const completedCount = (progress?.completedModules || []).length;

  return (
    <div className="cyber-grid-bg">
      {/* 1. Первый экран (Above the Fold — правило 5 секунд) */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-4 lg:col-span-6">
            <div className="inline-flex items-center gap-2 border-b border-[var(--border-color)] pb-1.5 font-mono text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>Направление 02 · Кибербезопасность · Бишкек</span>
            </div>

            <h1 className="font-display text-3xl font-extrabold leading-[1.12] text-[var(--text-primary)] sm:text-4xl lg:text-[40px]">
              Кибербезопасность: учебный портал и практика
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
              Здесь собраны программа обучения, конспекты, шпаргалки и инструменты безопасности в
              браузере. Изучайте теорию, решайте задачи дня и отрабатывайте навыки на практике.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/learn"
                className="btn-primary inline-flex items-center gap-2 rounded px-4 py-2.5 text-xs font-semibold sm:text-sm"
              >
                <BookOpen className="h-4 w-4" />
                <span>Начать обучение</span>
              </Link>
              <Link
                to="/cyber-lab"
                className="btn-secondary inline-flex items-center gap-2 rounded px-4 py-2.5 font-mono text-xs font-semibold sm:text-sm"
              >
                <Terminal className="h-4 w-4" />
                <span>Открыть Cyber Lab</span>
              </Link>
            </div>

            {/* Компактные факты без воды */}
            <div className="grid gap-2 border-t border-[var(--border-color)] pt-4 sm:grid-cols-3">
              {KEY_FACTS.map((fact) => (
                <div key={fact.label} className="space-y-0.5">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {fact.label}
                  </div>
                  <div className="text-xs font-medium text-[var(--text-primary)]">{fact.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Справа: живой виджет «Твой прогресс и Задание дня» */}
          <div className="space-y-3 lg:col-span-6">
            <div className="cyber-card flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--text-primary)]">
                <Flame className="h-4 w-4 text-orange-500 fill-orange-500/25" />
                <span>ТВОЙ ПРОГРЕСС</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[var(--text-secondary)]">
                <span>
                  Стрик: <strong className="text-[var(--text-primary)]">{streakDays} дн.</strong>
                </span>
                <span>·</span>
                <span>
                  Опыт: <strong className="text-[var(--text-primary)]">{xp} XP</strong>
                </span>
                <span>·</span>
                <span>
                  Модули:{' '}
                  <strong className="text-[var(--text-primary)]">
                    {completedCount}/{LEARNING_MODULES.length}
                  </strong>
                </span>
              </div>
            </div>

            <DailyChallenge progress={progress} compact />
          </div>
        </div>
      </section>

      {/* 2. Интерактивный мини-онбординг (4 шага) */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:pb-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)] sm:text-xl">
            С чего начать — навигация за 10 секунд
          </h2>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            4 ШАГА ПОРТАЛА
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ONBOARDING_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.step}
                to={item.to}
                className="cyber-card-interactive flex h-full flex-col justify-between gap-4 p-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between font-mono text-[11px] text-[var(--text-muted)]">
                    <span className="font-semibold text-[var(--text-primary)]">
                      {item.step} // ШАГ
                    </span>
                    <Icon className="h-4 w-4 text-[var(--text-primary)]" />
                  </div>
                  <div className="font-display text-sm font-bold text-[var(--text-primary)]">
                    {item.title}
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.desc}
                  </p>
                </div>

                <div className="inline-flex items-center gap-1.5 border-t border-[var(--border-color)] pt-2.5 font-mono text-xs font-semibold text-[var(--text-primary)]">
                  <span>{item.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Единая двухколоночная панель: Радар CVE + Новости */}
      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
        <div className="grid items-stretch gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <LiveCveFeed limit={4} />
          </div>

          <div className="cyber-card flex flex-col justify-between p-5 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
                <div className="font-mono text-xs font-semibold tracking-wider text-[var(--text-primary)] uppercase">
                  Свежие новости и разборы
                </div>
                <Link
                  to="/news"
                  className="font-mono text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline"
                >
                  Все новости →
                </Link>
              </div>

              <div className="mt-2 divide-y divide-[var(--border-color)]">
                {latestNews.map((item) => (
                  <Link
                    key={item.id}
                    to={`/news/${item.id}`}
                    className="group block py-3 transition-colors"
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-muted)]">
                      <span className="font-semibold text-[var(--text-primary)]">
                        [{item.category}]
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {item.date}
                      </span>
                    </div>
                    <div className="mt-1 font-display text-sm font-semibold text-[var(--text-primary)] group-hover:underline">
                      {item.title}
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <Link
              to="/curriculum"
              className="btn-secondary mt-4 flex items-center justify-between rounded px-4 py-2.5 text-xs font-semibold"
            >
              <span>Смотреть программу обучения (Уровни 1–3)</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
