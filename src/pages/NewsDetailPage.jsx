import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock } from 'lucide-react';
import { getNewsById } from '../services/contentService';

export default function NewsDetailPage() {
  const { id } = useParams();
  const [article, setArticle] = useState(undefined);

  useEffect(() => {
    getNewsById(id).then(setArticle);
  }, [id]);

  if (article === undefined) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 font-mono text-xs text-[var(--text-secondary)]">
        Загрузка материала...
      </div>
    );
  }

  if (!article) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          Новость не найдена
        </h1>
        <Link
          to="/news"
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Вернуться к новостям</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <Link
        to="/news"
        className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[var(--accent)] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Назад к новостям</span>
      </Link>

      <article className="cyber-card space-y-5 rounded-xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[var(--text-secondary)]">
          <span
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent)',
              borderColor: 'var(--accent)',
            }}
            className="rounded border px-2.5 py-0.5 font-semibold"
          >
            {article.category}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {article.date}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {article.readTime}
          </span>
        </div>

        <h1 className="font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
          {article.title}
        </h1>

        <p className="cyber-soft rounded-lg p-4 text-sm font-medium text-[var(--accent-indigo)]">
          {article.summary}
        </p>

        <div className="space-y-4 text-sm leading-relaxed text-[var(--text-primary)]">
          {article.content.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      </article>
    </div>
  );
}
