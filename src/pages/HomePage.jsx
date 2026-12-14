import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Terminal } from 'lucide-react';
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
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <div className="inline-flex items-center gap-2 border-b border-[var(--border-color)] pb-1.5 font-mono text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>CYBERSEC HUB &amp; DEFENSE LAB</span>
            </div>

            <h1 className="font-display text-3xl font-extrabold leading-[1.12] text-[var(--text-primary)] sm:text-4xl lg:text-[42px]">
              Кибербезопасность: защита сетей, кода и инфраструктуры
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Учебный портал направления «Кибербезопасность» и браузерная лаборатория{' '}
              <span className="font-semibold text-[var(--text-primary)]">Cyber Lab</span>.
              Практический разбор уязвимостей, Linux-администрирование и реагирование на инциденты.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/cyber-lab"
                className="btn-primary inline-flex items-center gap-2 rounded px-4 py-2.5 font-mono text-xs font-semibold sm:text-sm"
              >
                <Terminal className="h-4 w-4" />
                <span>Открыть Cyber Lab</span>
              </Link>
              <Link
                to="/curriculum"
                className="btn-secondary inline-flex items-center gap-2 rounded px-4 py-2.5 text-xs font-semibold sm:text-sm"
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

      {/* Единая матрица направлений в стиле Swiss Tech */}
      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
        <div className="grid divide-y divide-[var(--border-color)] border border-[var(--border-color)] bg-[var(--bg-elevated)] md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className="p-5 sm:p-6">
            <div className="font-mono text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
              01 // ПРОГРАММА
            </div>
            <div className="mt-2.5 font-display text-2xl font-bold text-[var(--text-primary)]">
              3 уровня · 80% практики
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Пошаговый трек от основ Linux и сетей до анализа веб-уязвимостей и SOC.
            </p>
          </div>

          <div className="p-5 sm:p-6">
            <div className="font-mono text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
              02 // КЛЮЧЕВЫЕ СТЕКИ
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

          <div className="p-5 sm:p-6">
            <div className="font-mono text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
              03 // ПРАКТИКА И CTF
            </div>
            <div className="mt-2.5 font-display text-xl font-bold text-[var(--text-primary)]">
              Лаборатории + Сборная CTF
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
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

          <div className="cyber-card flex flex-col justify-between p-5 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
                <div className="font-mono text-xs font-semibold tracking-wider text-[var(--text-primary)] uppercase">
                  Лента событий и разборов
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
                    className="group block py-3.5 transition-colors"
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
              to="/cyber-lab"
              className="btn-secondary mt-4 flex items-center justify-between rounded px-4 py-2.5 text-xs font-semibold"
            >
              <span>Запустить браузерные инструменты Cyber Lab</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
