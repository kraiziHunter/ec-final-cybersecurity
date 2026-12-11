import { useEffect, useState } from 'react';
import { Code2, Flag, Trophy } from 'lucide-react';
import { getCtfData, getProjects } from '../services/contentService';

const PROJECT_FILTERS = ['Все', 'Сетевая безопасность', 'Web Security', 'Криптография', 'Инструменты'];

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [ctf, setCtf] = useState({ categories: [], achievements: [] });
  const [filter, setFilter] = useState('Все');

  useEffect(() => {
    getProjects().then(setProjects);
    getCtfData().then(setCtf);
  }, []);

  const visibleProjects =
    filter === 'Все' ? projects : projects.filter((p) => p.category === filter);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      {/* Проекты студентов */}
      <section className="space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-[#06B6D4]/30 bg-[#06B6D4]/10 px-2.5 py-1 font-mono text-[11px] text-[#06B6D4]">
            <Code2 className="h-3.5 w-3.5" />
            ПРОЕКТЫ СТУДЕНТОВ И CTF-АРЕНА
          </span>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-[#F3F4F6] sm:text-3xl">
            Разработки студентов и достижения CTF
          </h1>
          <p className="mt-1.5 text-sm text-[#9CA3AF]">
            Инструменты безопасности, созданные студентами на лабораторных и хакатонах.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {PROJECT_FILTERS.map((cat) => (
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

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleProjects.map((proj) => (
            <article key={proj.id} className="cyber-card rounded-xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="text-[#10B981]">{proj.category}</span>
                  <span className="text-[#9CA3AF]">{proj.year}</span>
                </div>
                <h2 className="mt-2 font-display text-base font-bold text-[#F3F4F6]">
                  {proj.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9CA3AF]">{proj.summary}</p>
              </div>

              <div className="mt-4 border-t border-white/10 pt-3">
                <div className="text-[11px] text-[#9CA3AF]">{proj.author}</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {proj.stack.map((s) => (
                    <span
                      key={s}
                      className="rounded border border-white/10 bg-[#0B0F17] px-2 py-0.5 font-mono text-[10px] text-[#06B6D4]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* CTF-арена и достижения */}
      <section className="cyber-card rounded-xl p-6 space-y-6">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-[#F59E0B]">
            <Flag className="h-4 w-4" />
            <span>CAPTURE THE FLAG (CTF)</span>
          </div>
          <h2 className="mt-1 font-display text-xl font-bold text-[#F3F4F6]">
            Категории CTF и достижения студентов колледжа
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {ctf.categories.map((cat) => (
            <div key={cat.code} className="rounded-lg border border-white/10 bg-[#0B0F17] p-3.5">
              <div className="font-mono text-xs font-bold text-[#10B981]">{cat.code}</div>
              <div className="mt-1 font-display text-sm font-semibold text-[#F3F4F6]">
                {cat.title}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[#9CA3AF]">{cat.desc}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-3 border-t border-white/10 pt-5">
          {ctf.achievements.map((ach) => (
            <div key={ach.id} className="rounded-lg border border-white/10 bg-[#0B0F17] p-4">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="inline-flex items-center gap-1 text-[#F59E0B] font-semibold">
                  <Trophy className="h-3.5 w-3.5" />
                  {ach.place}
                </span>
                <span className="text-[#9CA3AF]">{ach.date}</span>
              </div>
              <div className="mt-2 font-display text-sm font-bold text-[#F3F4F6]">{ach.event}</div>
              <div className="mt-1 font-mono text-[11px] text-[#06B6D4]">
                {ach.team} · {ach.focus}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
