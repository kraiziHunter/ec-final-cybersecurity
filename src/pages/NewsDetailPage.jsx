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
      <div className="mx-auto max-w-3xl px-4 py-16 font-mono text-xs text-[#9CA3AF]">
        Загрузка материала...
      </div>
    );
  }

  if (!article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#F3F4F6]">Новость не найдена</h1>
        <Link
          to="/news"
          className="inline-flex items-center gap-2 rounded-lg bg-[#10B981] px-4 py-2 text-xs font-semibold text-[#0B0F17]"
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
        className="inline-flex items-center gap-1.5 font-mono text-xs text-[#06B6D4] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Назад к новостям</span>
      </Link>

      <article className="cyber-card rounded-xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[#9CA3AF]">
          <span className="rounded border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-0.5 text-[#10B981]">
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

        <h1 className="font-display text-2xl font-extrabold text-[#F3F4F6] sm:text-3xl">
          {article.title}
        </h1>

        <p className="rounded-lg border border-white/10 bg-[#0B0F17] p-4 text-sm text-[#06B6D4]">
          {article.summary}
        </p>

        <div className="space-y-4 text-sm leading-relaxed text-[#F3F4F6]">
          {article.content.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      </article>
    </div>
  );
}
