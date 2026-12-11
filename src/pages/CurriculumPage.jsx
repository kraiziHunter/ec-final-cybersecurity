import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { getCurriculum } from '../services/contentService';

export default function CurriculumPage() {
  const [years, setYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState(1);

  useEffect(() => {
    getCurriculum().then(setYears);
  }, []);

  const activeYear = years.find((y) => y.year === selectedYear) || years[0];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-md border border-[#06B6D4]/30 bg-[#06B6D4]/10 px-2.5 py-1 font-mono text-[11px] text-[#06B6D4]">
          <BookOpen className="h-3.5 w-3.5" />
          УЧЕБНЫЙ ПЛАН
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[#F3F4F6] sm:text-3xl">
          Интерактивный учебный план по курсам
        </h1>
        <p className="mt-1.5 text-sm text-[#9CA3AF]">
          Переключайте курсы, чтобы изучить дисциплины, семестры и используемые инструменты.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {years.map((y) => (
          <button
            key={y.year}
            type="button"
            onClick={() => setSelectedYear(y.year)}
            className={`rounded-lg border px-4 py-2 font-mono text-xs font-semibold transition-colors cursor-pointer ${
              selectedYear === y.year
                ? 'border-[#10B981] bg-[#10B981]/15 text-[#10B981]'
                : 'border-white/10 bg-[#111827] text-[#9CA3AF] hover:text-[#F3F4F6]'
            }`}
          >
            {y.tabTitle}
          </button>
        ))}
      </div>

      {activeYear && (
        <div className="space-y-5">
          <div className="cyber-card rounded-xl p-4">
            <div className="font-display text-lg font-bold text-[#F3F4F6]">
              {activeYear.tabTitle}
            </div>
            <p className="mt-1 text-xs text-[#9CA3AF]">{activeYear.subtitle}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {activeYear.courses.map((course) => (
              <div key={course.code} className="cyber-card rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="rounded bg-[#10B981]/15 px-2 py-0.5 text-[#10B981]">
                      {course.code}
                    </span>
                    <span className="text-[#9CA3AF]">
                      {course.semester} · {course.hours} ч.
                    </span>
                  </div>
                  <h2 className="mt-3 font-display text-base font-bold text-[#F3F4F6]">
                    {course.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9CA3AF]">
                    {course.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-white/10 pt-3">
                  {course.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded border border-white/10 bg-[#0B0F17] px-2 py-0.5 font-mono text-[11px] text-[#06B6D4]"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
