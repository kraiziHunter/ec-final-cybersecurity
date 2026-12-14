import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Cpu, Flag, Lock, ShieldCheck, Terminal } from 'lucide-react';
import DailyChallenge from '../components/DailyChallenge';
import HeroTerminal from '../components/HeroTerminal';
import LiveCveFeed from '../components/LiveCveFeed';
import { getNews } from '../services/contentService';

const STACK_TAGS = ['Linux', 'Network Security', 'AppSec', 'Cryptography', 'SOC'];

export default function HomePage({ progress }) {
  const [latestNews, setLatestNews] = useState([]);

  useEffect(() => {
    getNews().then((items) => setLatestNews(items.slice(0, 3)));
  }, []);

  return (
    <div className="cyber-grid-bg">
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-12">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <span className="cyber-soft inline-flex items-center gap-2 rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Cyber Security Hub &amp; Lab
            </span>

            <h1 className="font-display text-3xl font-extrabold leading-tight text-[var(--text-primary)] sm:text-4xl lg:text-[42px]">
              Кибербезопасность: защита сетей, кода и инфраструктуры
            </h1>

            <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Портал направления «Кибербезопасность» и открытая учебная лаборатория{' '}
              <span className="font-semibold text-[var(--text-primary)]">Cyber Lab</span>. Учим
              искать уязвимости, защищать серверы Linux и реагировать на инциденты.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/cyber-lab"
                className="btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 font-mono text-xs font-semibold sm:text-sm"
              >
                <Terminal className="h-4 w-4" />
                <span>Открыть Cyber Lab</span>
              </Link>
              <Link
                to="/curriculum"
                className="btn-secondary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold sm:text-sm"
              >
                <span>Программа обучения</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroTerminal />
          </div>
        </div>
      </section>

      {/* Bento-сетка */}
      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="cyber-card rounded-xl p-5 md:col-span-4">
            <div className="font-mono text-[11px] font-semibold uppercase text-[var(--text-muted)]">
              Программа
            </div>
            <div className="mt-2 font-display text-2xl font-bold text-[var(--text-primary)]">
              3 уровня · 80% практики
            </div>
            <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
              Пошаговый трек от основ Linux и сетей до анализа веб-уязвимостей и SOC.
            </p>
          </div>

          <div className="cyber-card rounded-xl p-5 md:col-span-4">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase text-[var(--text-muted)]">
              <Cpu className="h-3.5 w-3.5 text-[var(--text-primary)]" />
              <span>Ключевые стеки</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {STACK_TAGS.map((tag) => (
                <span
                  key={tag}
                  className="cyber-soft rounded px-2.5 py-1 font-mono text-xs text-[var(--text-primary)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="cyber-card rounded-xl p-5 md:col-span-4">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase text-[var(--text-muted)]">
              <Flag className="h-3.5 w-3.5 text-[var(--text-primary)]" />
              <span>Практика и CTF</span>
            </div>
            <div className="mt-2 font-display text-lg font-bold text-[var(--text-primary)]">
              Лаборатории + Сборная CTF
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Практика в изолированных стендах, хакатоны и победы на турнирах (1 место Cyber Cup).
            </p>
          </div>
        </div>
      </section>

      {/* Задание дня */}
      <DailyChallenge progress={progress} />

      {/* CVE + Новости */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <LiveCveFeed limit={4} />
          </div>

          <div className="cyber-card flex flex-col justify-between rounded-xl p-5 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--text-primary)]">
                  <Lock className="h-4 w-4" />
                  <span>Новости направления</span>
                </div>
                <Link
                  to="/news"
                  className="font-mono text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline"
                >
                  Все новости →
                </Link>
              </div>

              <div className="mt-4 space-y-3">
                {latestNews.map((item) => (
                  <Link
                    key={item.id}
                    to={`/news/${item.id}`}
                    className="cyber-card-interactive block rounded-lg p-3.5"
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-muted)]">
                      <span className="font-semibold text-[var(--text-primary)]">
                        {item.category}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {item.date}
                      </span>
                    </div>
                    <div className="mt-1 font-display text-sm font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <Link
              to="/cyber-lab"
              className="btn-secondary mt-4 flex items-center justify-between rounded-lg px-4 py-3 text-xs font-semibold"
            >
              <span>Проверить пароль, URL или фишинг в Cyber Lab</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
