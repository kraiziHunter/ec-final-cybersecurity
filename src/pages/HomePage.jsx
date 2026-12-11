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
      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-12">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-md border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-1 font-mono text-[11px] text-[#10B981]">
              <ShieldCheck className="h-3.5 w-3.5" />
              E|C Engineering College · Бишкек
            </span>

            <h1 className="font-display text-3xl font-extrabold leading-tight text-[#F3F4F6] sm:text-4xl lg:text-[42px]">
              Кибербезопасность: защита сетей, кода и инфраструктуры
            </h1>

            <p className="text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
              Официальный портал направления «Кибербезопасность» и открытая учебная лаборатория{' '}
              <span className="text-[#06B6D4] font-medium">Cyber Lab</span>. Учим искать
              уязвимости, защищать серверы Linux и реагировать на инциденты.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/contacts"
                className="inline-flex items-center gap-2 rounded-lg bg-[#10B981] px-4 py-2.5 text-xs font-semibold text-[#0B0F17] hover:bg-[#059669] transition-colors sm:text-sm"
              >
                <span>Поступить на направление</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/cyber-lab"
                className="inline-flex items-center gap-2 rounded-lg border border-[#06B6D4]/40 bg-[#06B6D4]/10 px-4 py-2.5 font-mono text-xs font-semibold text-[#06B6D4] hover:bg-[#06B6D4]/20 transition-colors sm:text-sm"
              >
                <Terminal className="h-4 w-4" />
                <span>Открыть Cyber Lab</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroTerminal />
          </div>
        </div>
      </section>

      {/* Bento-сетка преимуществ */}
      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="cyber-card rounded-xl p-5 md:col-span-4">
            <div className="font-mono text-[11px] uppercase text-[#10B981]">Срок обучения</div>
            <div className="mt-2 font-display text-2xl font-bold text-[#F3F4F6]">
              2 г. 10 мес. / 1 г. 10 мес.
            </div>
            <p className="mt-1.5 text-xs text-[#9CA3AF]">
              Очная форма на базе 9 или 11 класса. Без обязательного ОРТ — внутренний отбор.
            </p>
          </div>

          <div className="cyber-card rounded-xl p-5 md:col-span-4">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase text-[#06B6D4]">
              <Cpu className="h-3.5 w-3.5" />
              <span>Ключевые стеки</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {STACK_TAGS.map((tag) => (
                <span
                  key={tag}
                  className="rounded border border-white/10 bg-[#0B0F17] px-2.5 py-1 font-mono text-xs text-[#F3F4F6]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="cyber-card rounded-xl p-5 md:col-span-4">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase text-[#F59E0B]">
              <Flag className="h-3.5 w-3.5" />
              <span>Практика и CTF</span>
            </div>
            <div className="mt-2 font-display text-lg font-bold text-[#F3F4F6]">
              Лаборатории + Сборная CTF
            </div>
            <p className="mt-1 text-xs text-[#9CA3AF]">
              Практика в изолированных стендах, хакатоны и победы на турнирах (1 место Cyber Cup).
            </p>
          </div>
        </div>
      </section>

      {/* Быстрый виджет CVE + Новости */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <LiveCveFeed limit={4} />
          </div>

          <div className="cyber-card rounded-xl p-5 lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2 font-mono text-xs text-[#10B981]">
                  <Lock className="h-4 w-4" />
                  <span>Новости направления</span>
                </div>
                <Link to="/news" className="font-mono text-xs text-[#06B6D4] hover:underline">
                  Все новости →
                </Link>
              </div>

              <div className="mt-4 space-y-3">
                {latestNews.map((item) => (
                  <Link
                    key={item.id}
                    to={`/news/${item.id}`}
                    className="block rounded-lg border border-white/10 bg-[#0B0F17] p-3.5 hover:border-[#10B981]/50 transition-colors"
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] text-[#9CA3AF]">
                      <span className="text-[#10B981]">{item.category}</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {item.date}
                      </span>
                    </div>
                    <div className="mt-1 font-display text-sm font-semibold text-[#F3F4F6]">
                      {item.title}
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <Link
              to="/cyber-lab"
              className="mt-4 flex items-center justify-between rounded-lg border border-[#10B981]/30 bg-[#10B981]/10 px-4 py-3 text-xs font-semibold text-[#10B981] hover:bg-[#10B981]/20 transition-colors"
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
