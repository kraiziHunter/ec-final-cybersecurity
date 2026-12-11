import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Cpu, Flag, Lock, ShieldCheck, Terminal } from 'lucide-react';
import HeroTerminal from '../components/HeroTerminal';
import LiveCveFeed from '../components/LiveCveFeed';
import { getNews } from '../services/contentService';

const STACK_TAGS = ['Linux', 'Network Security', 'AppSec', 'Cryptography', 'SOC'];

export default function HomePage() {
  const [latestNews, setLatestNews] = useState([]);

  useEffect(() => {
    getNews().then((items) => setLatestNews(items.slice(0, 3)));
  }, []);

  return (
    <div className="cyber-grid-bg">
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-12">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <span
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
                borderColor: 'var(--accent)',
              }}
              className="inline-flex items-center gap-2 rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Cyber Security Hub · Бишкек
            </span>

            <h1 className="font-display text-3xl font-extrabold leading-tight text-[var(--text-primary)] sm:text-4xl lg:text-[42px]">
              Кибербезопасность: защита сетей, кода и инфраструктуры
            </h1>

            <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Портал направления «Кибербезопасность» и открытая учебная лаборатория{' '}
              <span className="font-semibold text-[var(--accent-indigo)]">Cyber Lab</span>. Учим
              искать уязвимости, защищать серверы Linux и реагировать на инциденты.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/contacts"
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] transition-colors sm:text-sm"
              >
                <span>Связаться с нами</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/cyber-lab"
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2.5 font-mono text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors sm:text-sm"
              >
                <Terminal className="h-4 w-4 text-[var(--accent)]" />
                <span>Открыть Cyber Lab</span>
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
            <div className="font-mono text-[11px] font-semibold uppercase text-[var(--accent)]">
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
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase text-[var(--accent-indigo)]">
              <Cpu className="h-3.5 w-3.5" />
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
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase text-[var(--accent-teal)]">
              <Flag className="h-3.5 w-3.5" />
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

      {/* CVE + Новости */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <LiveCveFeed limit={4} />
          </div>

          <div className="cyber-card flex flex-col justify-between rounded-xl p-5 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--accent)]">
                  <Lock className="h-4 w-4" />
                  <span>Новости направления</span>
                </div>
                <Link
                  to="/news"
                  className="font-mono text-xs font-medium text-[var(--accent)] hover:underline"
                >
                  Все новости →
                </Link>
              </div>

              <div className="mt-4 space-y-3">
                {latestNews.map((item) => (
                  <Link
                    key={item.id}
                    to={`/news/${item.id}`}
                    className="cyber-soft block rounded-lg p-3.5 hover:border-[var(--accent)] transition-colors"
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-secondary)]">
                      <span className="font-semibold text-[var(--accent-teal)]">{item.category}</span>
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
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent)',
                color: 'var(--accent)',
              }}
              className="mt-4 flex items-center justify-between rounded-lg border px-4 py-3 text-xs font-semibold transition-opacity hover:opacity-90"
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
