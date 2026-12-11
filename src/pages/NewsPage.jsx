import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Calendar, Newspaper } from 'lucide-react';
import { getNews } from '../services/contentService';

const NEWS_FILTERS = ['Все', 'События', 'Достижения', 'Анонсы'];

export default function NewsPage({ bookmarks = [], onToggleBookmark }) {
  const [news, setNews] = useState([]);
  const [filter, setFilter] = useState('Все');

  useEffect(() => {
    getNews().then(setNews);
  }, []);

  const visible = filter === 'Все' ? news : news.filter((n) => n.category === filter);
  const isSaved = (id) => bookmarks.some((b) => b.id === `news-${id}`);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div className="max-w-3xl">
        <span
          style={{
            backgroundColor: 'var(--accent-soft)',
            color: 'var(--accent)',
            borderColor: 'var(--accent)',
          }}
          className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold"
        >
          <Newspaper className="h-3.5 w-3.5" />
          НОВОСТИ И СОБЫТИЯ
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
          Лента событий направления
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Хакатоны, воркшопы, победы на олимпиадах и открытые мероприятия.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {NEWS_FILTERS.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            style={
              filter === cat
                ? {
                    borderColor: 'var(--accent)',
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent)',
                  }
                : undefined
            }
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-1.5 font-mono text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {visible.map((item) => {
          const saved = isSaved(item.id);
          return (
            <article
              key={item.id}
              className="cyber-card flex flex-col justify-between rounded-xl p-5"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="font-semibold text-[var(--accent-teal)]">{item.category}</span>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-[var(--text-secondary)]">
                      <Calendar className="h-3.5 w-3.5" />
                      {item.date}
                    </span>
                    {onToggleBookmark && (
                      <button
                        type="button"
                        onClick={() =>
                          onToggleBookmark({
                            id: `news-${item.id}`,
                            type: 'Новость',
                            title: item.title,
                            url: `/news/${item.id}`,
                          })
                        }
                        aria-label={`Сохранить новость ${item.id}`}
                        style={
                          saved
                            ? { borderColor: 'var(--accent)', color: 'var(--accent)' }
                            : undefined
                        }
                        className="rounded border border-[var(--border-subtle)] bg-[var(--bg-soft)] p-1 text-[var(--text-secondary)] hover:text-[var(--accent)] cursor-pointer"
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <h2 className="mt-2.5 font-display text-lg font-bold text-[var(--text-primary)]">
                  <Link
                    to={`/news/${item.id}`}
                    className="hover:text-[var(--accent)] transition-colors"
                  >
                    {item.title}
                  </Link>
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {item.summary}
                </p>
              </div>

              <div className="mt-4 pt-2">
                <Link
                  to={`/news/${item.id}`}
                  className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--accent)] hover:underline"
                >
                  <span>Читать подробнее</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
