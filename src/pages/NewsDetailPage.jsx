import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock } from 'lucide-react';
import NewsCard from '../components/NewsCard';
import { NEWS_ITEMS } from '../data/news';

export default function NewsDetailPage() {
  const { id } = useParams();
  const article = NEWS_ITEMS.find((item) => item.id === id);

  if (!article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-2xl font-bold text-[#111827]">Новость не найдена</h1>
        <p className="mt-2 text-sm text-[#4B5563]">
          Возможно, материал был перемещён или удалён.
        </p>
        <Link
          to="/news"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Вернуться к новостям</span>
        </Link>
      </div>
    );
  }

  const related = NEWS_ITEMS.filter((item) => item.id !== article.id).slice(0, 2);

  return (
    <div className="mx-auto max-w-4xl space-y-10 px-4 py-10 sm:px-6">
      <div>
        <Link
          to="/news"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F766E] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Все новости</span>
        </Link>

        <article className="card-elevated mt-5 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#4B5563]">
            <span className="rounded-full bg-[#CCFBF1] px-2.5 py-0.5 font-semibold text-[#0F766E]">
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {article.date}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {article.readTime} чтения
            </span>
          </div>

          <h1 className="mt-4 font-display text-2xl font-extrabold text-[#111827] sm:text-3xl">
            {article.title}
          </h1>

          <p className="mt-3 rounded-lg bg-[#EDF1F5] p-4 text-base font-medium text-[#1E3A5F]">
            {article.summary}
          </p>

          <div className="mt-6 space-y-4 text-base leading-relaxed text-[#111827]">
            {article.content.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </article>
      </div>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[#111827]">Читайте также</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {related.map((item) => (
            <NewsCard key={item.id} item={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
