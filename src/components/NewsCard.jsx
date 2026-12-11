import { Link } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';

export default function NewsCard({ item }) {
  return (
    <article className="card-elevated flex flex-col justify-between rounded-xl p-5 transition-shadow hover:shadow-md">
      <div>
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="rounded-full bg-[#EDF1F5] px-2.5 py-0.5 font-semibold text-[#1E3A5F]">
            {item.category}
          </span>
          <span className="inline-flex items-center gap-1 text-[#4B5563]">
            <Calendar className="h-3.5 w-3.5" />
            {item.date}
          </span>
        </div>

        <h3 className="mt-3 font-display text-lg font-bold text-[#111827]">
          <Link to={`/news/${item.id}`} className="hover:text-[#0F766E] transition-colors">
            {item.title}
          </Link>
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">{item.summary}</p>
      </div>

      <div className="mt-4 pt-2">
        <Link
          to={`/news/${item.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] hover:underline"
        >
          <span>Читать полностью</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}
