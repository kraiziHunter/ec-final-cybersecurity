import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Code2, Flag, Trophy } from 'lucide-react';
import CtfArena from '../components/CtfArena';
import { getCtfData, getProjects } from '../services/contentService';

const PROJECT_FILTERS = [
  'Все',
  'Сетевая безопасность',
  'SOC и Форензика',
  'Веб-безопасность',
  'CTF и Инструменты',
];

export default function ProjectsPage({ user, ctfSolvedIds = [], onCtfSolved }) {
  const { hash } = useLocation();
  const [projects, setProjects] = useState([]);
  const [ctf, setCtf] = useState({ categories: [], achievements: [] });
  const [filter, setFilter] = useState('Все');

  useEffect(() => {
    getProjects().then(setProjects);
    getCtfData().then(setCtf);
  }, []);

  useEffect(() => {
    if (hash !== '#ctf-arena' || projects.length === 0) return;
    const el = document.getElementById('ctf-arena');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [hash, projects.length]);

  const visibleProjects =
    filter === 'Все' ? projects : projects.filter((p) => p.category === filter);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      <section className="space-y-6">
        <div>
          <span className="cyber-soft inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
            <Code2 className="h-3.5 w-3.5" />
            ПРОЕКТЫ И CTF-АРЕНА
          </span>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
            Разработки и достижения CTF
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Инструменты безопасности, созданные участниками лаборатории и на хакатонах.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {PROJECT_FILTERS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-lg px-3.5 py-1.5 font-mono text-xs font-medium cursor-pointer ${
                filter === cat ? 'btn-primary' : 'btn-secondary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleProjects.map((proj) => (
            <article key={proj.id} className="cyber-card flex flex-col justify-between rounded-xl p-5">
              <div>
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="font-semibold text-[var(--text-primary)]">{proj.category}</span>
                  <span className="text-[var(--text-muted)]">{proj.year}</span>
                </div>
                <h2 className="mt-2 font-display text-base font-bold text-[var(--text-primary)]">
                  {proj.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {proj.summary}
                </p>
              </div>

              <div className="mt-4 border-t border-[var(--border-color)] pt-3">
                <div className="text-[11px] text-[var(--text-muted)]">{proj.author}</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {proj.stack.map((s) => (
                    <span
                      key={s}
                      className="cyber-soft rounded px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--text-primary)]"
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

      <CtfArena user={user} solvedIds={ctfSolvedIds} onSolve={onCtfSolved} />

      <section className="cyber-card space-y-6 rounded-xl p-6">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--text-primary)]">
            <Flag className="h-4 w-4" />
            <span>CAPTURE THE FLAG (CTF)</span>
          </div>
          <h2 className="mt-1 font-display text-xl font-bold text-[var(--text-primary)]">
            Категории CTF и достижения команд
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {ctf.categories.map((cat) => (
            <div key={cat.code} className="cyber-soft rounded-lg p-3.5">
              <div className="font-mono text-xs font-bold text-[var(--text-primary)]">{cat.code}</div>
              <div className="mt-1 font-display text-sm font-semibold text-[var(--text-primary)]">
                {cat.title}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                {cat.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="grid gap-4 border-t border-[var(--border-color)] pt-5 md:grid-cols-3">
          {ctf.achievements.map((ach) => (
            <div key={ach.id} className="cyber-soft rounded-lg p-4">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]">
                  <Trophy className="h-3.5 w-3.5" />
                  {ach.place}
                </span>
                <span className="text-[var(--text-muted)]">{ach.date}</span>
              </div>
              <div className="mt-2 font-display text-sm font-bold text-[var(--text-primary)]">
                {ach.event}
              </div>
              <div className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">
                {ach.team} · {ach.focus}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
