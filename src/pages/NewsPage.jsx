import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Newspaper } from 'lucide-react';
import { getNews } from '../services/contentService';

const NEWS_FILTERS = ['Все', 'События', 'Достижения', 'Анонсы'];

export default function NewsPage() {
  const [news, setNews] = useState([]);
  const [filter, setFilter] = useState('Все');

  useEffect(() => {
    getNews().then(setNews);
  }, []);

  const visible = filter === 'Все' ? news : news.filter((n) => n.category === filter);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-md border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-1 font-mono text-[11px] text-[#10B981]">
          <Newspaper className="h-3.5 w-3.5" />
          НОВОСТИ И СОБЫТИЯ
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[#F3F4F6] sm:text-3xl">
          Лента событий направления
        </h1>
        <p className="mt-1.5 text-sm text-[#9CA3AF]">
          Хакатоны, воркшопы, победы на олимпиадах и дни открытых дверей.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {NEWS_FILTERS.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`rounded-lg border px-3.5 py-1.5 font-mono text-xs font-medium transition-colors cursor-pointer ${
              filter === cat
                ? 'border-[#10B981] bg-[#10B981]/15 text-[#10B981]'
                : 'border-white/10 bg-[#111827] text-[#9CA3AF] hover:text-[#F3F4F6]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {visible.map((item) => (
          <article key={item.id} className="cyber-card rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-[#10B981]">{item.category}</span>
                <span className="inline-flex items-center gap-1 text-[#9CA3AF]">
                  <Calendar className="h-3.5 w-3.5" />
                  {item.date}
                </span>
              </div>
              <h2 className="mt-2.5 font-display text-lg font-bold text-[#F3F4F6]">
                <Link to={`/news/${item.id}`} className="hover:text-[#10B981] transition-colors">
                  {item.title}
                </Link>
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#9CA3AF]">{item.summary}</p>
            </div>

            <div className="mt-4 pt-2">
              <Link
                to={`/news/${item.id}`}
                className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#06B6D4] hover:underline"
              >
                <span>Читать подробнее</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
