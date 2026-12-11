import { useState } from 'react';
import NewsCard from '../components/NewsCard';
import { NEWS_ITEMS } from '../data/news';

const NEWS_CATEGORIES = ['Все', 'Достижения', 'События', 'Мастер-класс', 'Карьера'];

export default function NewsPage() {
  const [category, setCategory] = useState('Все');

  const filtered =
    category === 'Все'
      ? NEWS_ITEMS
      : NEWS_ITEMS.filter((item) => item.category === category);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      <div>
        <span className="rounded-full bg-[#CCFBF1] px-3 py-1 text-xs font-semibold text-[#0F766E]">
          События кафедры
        </span>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-[#111827] sm:text-4xl">
          Новости и мероприятия
        </h1>
        <p className="mt-2 text-base text-[#4B5563]">
          Актуальные события направления «Кибербезопасность», победы на CTF и открытые лекции.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {NEWS_CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                active
                  ? 'border-[#0F766E] bg-[#0F766E] text-white'
                  : 'border-[#E2E6EC] bg-[#FFFFFF] text-[#4B5563] hover:bg-[#EDF1F5] hover:text-[#111827]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {filtered.map((item) => (
          <NewsCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}
