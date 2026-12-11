import { useEffect, useState } from 'react';
import { Bookmark, BookOpen } from 'lucide-react';
import { getCurriculum } from '../services/contentService';

export default function CurriculumPage({ bookmarks = [], onToggleBookmark }) {
  const [years, setYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState(1);

  useEffect(() => {
    getCurriculum().then(setYears);
  }, []);

  const activeYear = years.find((y) => y.year === selectedYear) || years[0];
  const isSaved = (id) => bookmarks.some((b) => b.id === id);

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
          <BookOpen className="h-3.5 w-3.5" />
          ПРОГРАММА ОБУЧЕНИЯ
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
          Интерактивная программа по уровням
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Переключайте уровни, чтобы изучить модули, темы и используемые инструменты.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {years.map((y) => (
          <button
            key={y.year}
            type="button"
            onClick={() => setSelectedYear(y.year)}
            style={
              selectedYear === y.year
                ? {
                    borderColor: 'var(--accent)',
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent)',
                  }
                : undefined
            }
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2 font-mono text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            {y.tabTitle}
          </button>
        ))}
      </div>

      {activeYear && (
        <div className="space-y-5">
          <div className="cyber-card rounded-xl p-4">
            <div className="font-display text-lg font-bold text-[var(--text-primary)]">
              {activeYear.tabTitle}
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">{activeYear.subtitle}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {activeYear.courses.map((course) => {
              const saved = isSaved(course.code);
              return (
                <div
                  key={course.code}
                  className="cyber-card flex flex-col justify-between rounded-xl p-5"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span
                        style={{
                          backgroundColor: 'var(--accent-soft)',
                          color: 'var(--accent)',
                        }}
                        className="rounded px-2 py-0.5 font-semibold"
                      >
                        {course.code}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[var(--text-secondary)]">
                          {course.semester} · {course.hours} ч.
                        </span>
                        {onToggleBookmark && (
                          <button
                            type="button"
                            onClick={() =>
                              onToggleBookmark({
                                id: course.code,
                                type: 'Модуль',
                                title: course.title,
                                url: '/curriculum',
                              })
                            }
                            aria-label={`Сохранить ${course.code}`}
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
                    <h2 className="mt-3 font-display text-base font-bold text-[var(--text-primary)]">
                      {course.title}
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {course.description}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] pt-3">
                    {course.tools.map((tool) => (
                      <span
                        key={tool}
                        className="cyber-soft rounded px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--accent-indigo)]"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
